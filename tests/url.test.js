import test from "node:test";
import assert from "node:assert/strict";
import { readParams, buildQuery } from "../src/url.js";

test("readParams reads q, state and status", () => {
  const params = readParams("?q=Kaveriya+Trading&state=Kerala&status=Active");
  assert.deepEqual(params, { q: "Kaveriya Trading", state: "Kerala", status: "Active" });
});

test("readParams returns empty strings when missing", () => {
  assert.deepEqual(readParams(""), { q: "", state: "", status: "" });
  assert.deepEqual(readParams("?q=blue%20peak"), { q: "blue peak", state: "", status: "" });
});

test("buildQuery omits empty values and encodes spaces and symbols", () => {
  assert.equal(buildQuery({ q: "", state: "", status: "" }), "");
  assert.equal(buildQuery({ q: "blue peak" }), "?q=blue+peak");
  assert.equal(
    buildQuery({ q: "Chandika Textiles (India)", state: "Tamil Nadu", status: "Strike Off" }),
    "?q=Chandika+Textiles+%28India%29&state=Tamil+Nadu&status=Strike+Off",
  );
});

test("buildQuery and readParams round-trip", () => {
  const original = { q: "U23118KA1990PLC114796", state: "Karnataka", status: "Active" };
  assert.deepEqual(readParams(buildQuery(original)), original);

  const queryOnly = { q: "Harbourly Trading", state: "", status: "" };
  assert.deepEqual(readParams(buildQuery(queryOnly)), queryOnly);
});
