import { describe, expect } from "bun:test";
import { gen, property } from "@anomaly/tear/pbt";
import { propTest } from "@anomaly/tear/pbt/bun";
import { calculateCompressionRatio, calculateSize, formatCompressionRatio, formatSize } from "../src/utils";

describe("formatSize", () => {
  propTest(
    "always names a unit from the table",
    property(gen.int({ min: 0, max: 2 ** 40 }), (bytes) => {
      expect(formatSize(bytes)).toMatch(/^\d+(\.\d)? (B|KB|MB|GB|TB|PB)$/);
    }),
  );
});

describe("formatCompressionRatio", () => {
  propTest(
    "a fraction in -1..1 reads as one minus sign and at most 100%",
    property(gen.float64({ min: -1, max: 1 }), (ratio) => {
      const out = formatCompressionRatio(ratio);
      if (out === "") return;
      expect(out).toMatch(/^[+-]\d+%$/);
      expect(Number.parseInt(out.slice(1), 10)).toBeLessThanOrEqual(100);
      expect(out[0]).toBe(ratio > 0 ? "-" : "+");
    }),
  );
});

describe("calculateCompressionRatio", () => {
  propTest(
    "unchanged input compresses by 0 and an empty result by 100",
    property(gen.string({ maxLength: 20 }), (s) => {
      expect(calculateCompressionRatio(s, s)).toBe(0);
      if (calculateSize(s) > 0) expect(calculateCompressionRatio(s, "")).toBe(100);
    }),
  );

  propTest(
    "a larger compressed size never improves the ratio",
    property(gen.string({ minLength: 1, maxLength: 20 }), gen.int(0, 30), gen.int(0, 30), (original, a, b) => {
      const [small, big] = a <= b ? [a, b] : [b, a];
      const compressed = (n: number) => "x".repeat(n);
      expect(calculateCompressionRatio(original, compressed(big))).toBeLessThanOrEqual(
        calculateCompressionRatio(original, compressed(small)),
      );
    }),
  );
});
