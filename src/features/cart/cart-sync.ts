import { changedLines } from "@/lib/cart/lines";
import { useAppStore } from "@/store";
import type { CartLine } from "@/types/cart";

// Keeps the cart of a logged-in visitor on the server. The store changes at once; the changed lines
// follow a moment later. Only those are sent, so the same account in two browsers loses nothing.

const CART_ENDPOINT = "/api/cart";
const SEND_DELAY_MS = 400;

/** The cart as the server has it. */
let synced: CartLine[] = [];
let loading: Promise<void> | null = null;
let sending: Promise<void> | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

async function request(method: "POST" | "PATCH", lines: CartLine[]) {
  const response = await fetch(CART_ENDPOINT, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lines }),
    // Lets the last change arrive when the page is closed.
    keepalive: true,
  });
  if (!response.ok) throw new Error(String(response.status));
  return response;
}

async function send() {
  for (;;) {
    const { user, userCart } = useAppStore.getState();
    if (!user || !userCart) return;
    const changes = changedLines(synced, userCart);
    if (changes.length === 0) return;
    await request("PATCH", changes);
    synced = userCart;
  }
}

/** Sends what hasn't been sent yet. Fails when the server can't be reached; the next call tries again. */
export function flushCart(): Promise<void> {
  clearTimeout(timer);
  sending ??= send().finally(() => {
    sending = null;
  });
  return sending;
}

const flushQuietly = () => void flushCart().catch(() => undefined);

async function load() {
  const store = useAppStore.getState();
  const userId = store.user?.id;
  if (!userId) return;
  store.setUserCartFailed(false);
  try {
    if (store.userCart) await flushCart();
    const { guestCart } = useAppStore.getState();
    const response = await request("POST", guestCart);
    const { lines }: { lines: CartLine[] } = await response.json();
    if (useAppStore.getState().user?.id !== userId) return;
    synced = lines;
    store.receiveUserCart(lines, guestCart);
  } catch {
    store.setUserCartFailed(true);
  }
}

/** Puts the guest cart into the account and shows the result. Never fails: the store has the outcome. */
export function loadUserCart(): Promise<void> {
  loading ??= load().finally(() => {
    loading = null;
  });
  return loading;
}

/** Sends every change from now on, until the returned function is called. */
export function startCartSync(): () => void {
  const unsubscribe = useAppStore.subscribe(({ userCart }, previous) => {
    if (!userCart || userCart === previous.userCart) return;
    clearTimeout(timer);
    timer = setTimeout(flushQuietly, SEND_DELAY_MS);
  });
  const onOnline = () => {
    const { user, userCart } = useAppStore.getState();
    if (user && !userCart) void loadUserCart();
    else flushQuietly();
  };
  const onHide = () => {
    if (document.visibilityState === "hidden") flushQuietly();
  };
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onHide);
  return () => {
    unsubscribe();
    window.removeEventListener("online", onOnline);
    document.removeEventListener("visibilitychange", onHide);
  };
}
