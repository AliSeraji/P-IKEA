import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Recording = { bytes: number; seconds: number; samples: number[] };

/** Reads a 16-bit WAV file. Its parts are looked up by name: editors add their own between them. */
function readWav(path: string): Recording {
  const file = readFileSync(path);
  expect(file.toString("latin1", 0, 4)).toBe("RIFF");
  expect(file.toString("latin1", 8, 12)).toBe("WAVE");

  const parts = new Map<string, Buffer>();
  for (let at = 12; at + 8 <= file.length;) {
    const size = file.readUInt32LE(at + 4);
    parts.set(
      file.toString("latin1", at, at + 4),
      file.subarray(at + 8, at + 8 + size),
    );
    at += 8 + size + (size % 2);
  }
  const format = parts.get("fmt ");
  const data = parts.get("data");
  if (!format || !data) throw new Error(`${path} has no sound`);
  expect(format.readUInt16LE(14)).toBe(16);

  const channels = format.readUInt16LE(2);
  const samples = Array.from({ length: Math.floor(data.length / 2) }, (_, i) =>
    Math.abs(data.readInt16LE(i * 2) / 32_768),
  );
  return {
    bytes: file.length,
    seconds: samples.length / channels / format.readUInt32LE(4),
    samples,
  };
}

describe.each(["on", "off"])("light-%s.wav", (name) => {
  const { bytes, seconds, samples } = readWav(
    `public/sounds/light-${name}.wav`,
  );
  const between = (from: number, to: number) =>
    samples.slice(
      Math.round((from / seconds) * samples.length),
      Math.round((to / seconds) * samples.length),
    );

  it("is short and small", () => {
    expect(seconds).toBeLessThan(0.25);
    expect(bytes).toBeLessThan(50_000);
  });

  it("clicks right away, at a modest volume, and ends in silence", () => {
    const loudest = Math.max(...samples);
    expect(loudest).toBeGreaterThan(0.4);
    expect(loudest).toBeLessThan(0.7);
    expect(Math.max(...between(0, 0.03))).toBe(loudest);
    expect(Math.max(...between(seconds - 0.005, seconds))).toBeLessThan(0.005);
  });
});
