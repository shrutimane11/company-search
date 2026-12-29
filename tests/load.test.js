import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadCompanies } from "../src/data.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");

async function withFetch(fakeFetch, run) {
  const original = globalThis.fetch;
  globalThis.fetch = fakeFetch;
  try {
    return await run();
  } finally {
    globalThis.fetch = original;
  }
}

test("loadCompanies throws a clear error for an HTTP failure", async () => {
  await withFetch(async () => ({ ok: false, status: 500 }), async () => {
    await assert.rejects(loadCompanies("data/companies.csv"), {
      message: "Could not load company data (HTTP 500)",
    });
  });
});

test("loadCompanies throws when the network request fails", async () => {
  await withFetch(
    async () => {
      throw new Error("Failed to fetch");
    },
    async () => {
      await assert.rejects(loadCompanies("data/companies.csv"), /Failed to fetch/);
    },
  );
});

test("loadCompanies reads the CSV from a successful response", async () => {
  await withFetch(
    async () => ({ ok: true, status: 200, text: async () => csv }),
    async () => {
      const { companies, problems } = await loadCompanies("data/companies.csv");
      assert.equal(companies.length, 600);
      assert.deepEqual(problems, []);
    },
  );
});
