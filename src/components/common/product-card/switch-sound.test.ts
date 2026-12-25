import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const HEADER_BYTES = 44;

describe.each(["on", "off"])("lamp-switch-%s.wav", (name) => {
  const file = readFileSync(`public/sounds/lamp-switch-${name}.wav`);
  const sampleRate = file.readUInt32LE(24);
  const samples = Array.from(
    { length: (file.length - HEADER_BYTES) / 2 },
    (_, index) => file.readInt16LE(HEADER_BYTES + index * 2) / 32_767,
  );
  const loudest = (part: number[]) => Math.max(...part.map(Math.abs));

  it("is a small mono WAV file", () => {
    expect(file.toString("latin1", 0, 4)).toBe("RIFF");
    expect(file.readUInt16LE(22)).toBe(1);
    expect(file.length).toBeLessThan(20_000);
  });

  it("clicks right away, at a modest volume, and ends in silence", () => {
    expect(loudest(samples)).toBeCloseTo(0.45, 2);
    expect(loudest(samples.slice(0, sampleRate * 0.01))).toBeGreaterThan(0.4);
    expect(loudest(samples.slice(-sampleRate * 0.005))).toBeLessThan(0.005);
  });
});
