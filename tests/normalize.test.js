import test from "node:test";
import assert from "node:assert/strict";
import { normalizeName, normalizeNumber } from "../src/normalize.js";

test("normalizeName lowercases, drops punctuation and swaps pvt and ltd", () => {
  const result = normalizeName("Harbourly Trading Pvt Ltd");
  assert.equal(result.text, "harbourly trading private limited");
  assert.deepEqual(result.words, ["harbourly", "trading", "private", "limited"]);
});

test("normalizeName turns brackets into spaces", () => {
  const result = normalizeName("Girnar Infra (India) Limited");
  assert.equal(result.text, "girnar infra india limited");
});

test("pvt and ltd change only as whole words", () => {
  assert.equal(normalizeName("pvt").text, "private");
  assert.equal(normalizeName("ltd").text, "limited");
  assert.equal(normalizeName("Pvt. Ltd.").text, "private limited");
  assert.equal(normalizeName("Pvtltd").text, "pvtltd");
  assert.equal(normalizeName("Spvt").text, "spvt");
  assert.equal(normalizeName("Ltdx").text, "ltdx");
  assert.equal(normalizeName("pvt-ltd").text, "private limited");
});

test("normalizeName handles an empty string", () => {
  assert.deepEqual(normalizeName(""), { text: "", words: [] });
});

test("normalizeNumber uppercases and removes spaces and hyphens", () => {
  assert.equal(normalizeNumber(" u23118ka-1990 plc 114796 "), "U23118KA1990PLC114796");
});
