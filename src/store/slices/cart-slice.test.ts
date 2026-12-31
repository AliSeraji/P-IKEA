import { beforeEach, describe, expect, it } from "vitest";
import type { SessionUser } from "@/types/user";
import { useAppStore } from "../index";
import { selectCartLines, selectIsCartReady } from "../selectors";

const user: SessionUser = {
  id: "u1",
  phone: "+989120000000",
  firstName: null,
  lastName: null,
  role: "customer",
};
const lamp = { productId: "lamp", variantId: null, quantity: 2 };
const sofa = { productId: "sofa", variantId: "grey", quantity: 1 };
const store = () => useAppStore.getState();
const cart = () => selectCartLines(store());
const isReady = () => selectIsCartReady(store());

beforeEach(() => {
  store().signOut();
  useAppStore.setState({
    hasHydrated: true,
    isSessionKnown: false,
    guestCart: [lamp],
  });
});

describe("cart before and after login", () => {
  it("waits until it is known who the visitor is", () => {
    expect(isReady()).toBe(false);
    store().setUser(null);
    expect(isReady()).toBe(true);
    store().setUser(user);
    expect(isReady()).toBe(false);
    store().receiveUserCart([], []);
    expect(isReady()).toBe(true);
  });

  it("moves from the browser to the account", () => {
    store().setUser(user);
    store().receiveUserCart([sofa, lamp], [lamp]);
    expect(cart()).toEqual([sofa, lamp]);
    expect(store().guestCart).toEqual([]);

    store().removeFromCart([lamp]);
    expect(store().userCart).toEqual([sofa]);
    expect(store().guestCart).toEqual([]);
  });

  it("keeps what is added while the account's cart loads", () => {
    store().setUser(user);
    store().addToCart({ ...lamp, quantity: 1 });
    store().addToCart({ ...sofa, variantId: "blue" });
    store().receiveUserCart([sofa, lamp], [lamp]);
    expect(cart()).toEqual([
      sofa,
      { ...lamp, quantity: 3 },
      { ...sofa, variantId: "blue" },
    ]);
  });

  it("forgets the account's cart on logout and for another user", () => {
    store().setUser(user);
    store().receiveUserCart([sofa], [lamp]);
    store().setUser({ ...user, firstName: "مینا" });
    expect(cart()).toEqual([sofa]);
    store().setUser({ ...user, id: "u2" });
    expect(store().userCart).toBeNull();
    store().receiveUserCart([sofa], []);
    store().signOut();
    expect(cart()).toEqual([]);
  });
});
