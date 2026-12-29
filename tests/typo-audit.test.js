import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCompanies } from "../src/data.js";
import { editDistance } from "../src/search.js";
import { buildAuditQueries, SEED } from "../scripts/typo-audit.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const { companies } = parseCompanies(csv);

test("the same seed produces the same audit queries", () => {
  const first = buildAuditQueries(companies, SEED);
  const second = buildAuditQueries(companies, SEED);

  assert.deepEqual(first, second);
});

test("missing-space queries are the full name with all spaces removed", () => {
  const { missingSpaces } = buildAuditQueries(companies, SEED);

  assert.equal(missingSpaces.length, 600);
  assert.equal(
    missingSpaces.every((entry) => !entry.query.includes(" ")),
    true,
  );
  assert.equal(
    missingSpaces.every((entry) => entry.query === entry.company.name.replaceAll(" ", "")),
    true,
  );
});

test("swapped-letter queries differ by exactly one neighbouring swap", () => {
  const { swapped } = buildAuditQueries(companies, SEED);

  assert.equal(swapped.length, 600);

  for (const { company, query } of swapped) {
    const original = company.name;
    assert.equal(query.length, original.length);
    assert.equal([...query].sort().join(""), [...original].sort().join(""));

    const different = [];
    for (let i = 0; i < original.length; i++) {
      if (original[i] !== query[i]) different.push(i);
    }

    assert.equal(different.length, 2);
    assert.equal(different[1] - different[0], 1);
    assert.equal(query[different[0]], original[different[1]]);
    assert.equal(query[different[1]], original[different[0]]);
  }
});

test("one-typo queries differ from the full name by exactly one edit", () => {
  const { typo } = buildAuditQueries(companies, SEED);

  assert.equal(typo.length, 600);
  for (const { company, query } of typo) {
    assert.notEqual(query, company.name);
    assert.equal(editDistance(company.name, query), 1);
  }
});
