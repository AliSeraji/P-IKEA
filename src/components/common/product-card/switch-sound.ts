/** Recordings of an antique desk lamp's switch (freesound.org 139961, CC0). */
const ON_URL = "/sounds/lamp-switch-on.wav";
const OFF_URL = "/sounds/lamp-switch-off.wav";
const SAMPLE_RATE = 48_000;

type Clicks = { on: AudioBuffer; off: AudioBuffer };

let clicks: Promise<Clicks> | null = null;
let context: AudioContext | null = null;

async function load(url: string) {
  const response = await fetch(url, { priority: "low" });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  // Unlike a normal audio context, an offline one may be used before the visitor presses anything.
  const decoder = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  return decoder.decodeAudioData(await response.arrayBuffer());
}

async function loadClicks(): Promise<Clicks> {
  const [on, off] = await Promise.all([load(ON_URL), load(OFF_URL)]);
  return { on, off };
}

function retryNextTime() {
  clicks = null;
}

/** Loads the sounds ahead of time, so the first press isn't late. */
export function preloadSwitchSounds() {
  clicks ??= loadClicks();
  clicks.catch(retryNextTime);
}

/** Opening the audio output takes about 0.1 s, so do it when the press begins, before the click. */
export function openAudio(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  context ??= new AudioContext();
  if (context.state !== "running") context.resume().catch(() => undefined);
  return context;
}

/** Call it from a click: browsers only allow sound after the visitor presses something. */
export function playSwitchSound(isOn: boolean) {
  const audio = openAudio();
  if (!audio) return;
  clicks ??= loadClicks();
  clicks.then(({ on, off }) => {
    const source = audio.createBufferSource();
    source.buffer = isOn ? on : off;
    source.connect(audio.destination);
    source.start();
  }, retryNextTime);
}
