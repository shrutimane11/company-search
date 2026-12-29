import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCompanies } from "../src/data.js";
import { filterCompanies, matchesFilters } from "../src/search.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const { companies } = parseCompanies(csv);

test("empty filters keep every company", () => {
  assert.equal(filterCompanies(companies, {}).length, 600);
  assert.equal(filterCompanies(companies, { state: "", status: "" }).length, 600);
});

test("a state filter keeps only that state", () => {
  const kerala = filterCompanies(companies, { state: "Kerala" });
  assert.equal(kerala.length, 52);
  assert.equal(kerala.every((company) => company.state === "Kerala"), true);
});

test("a status filter keeps only that status", () => {
  const active = filterCompanies(companies, { status: "Active" });
  assert.equal(active.length, 339);
  assert.equal(active.every((company) => company.status === "Active"), true);
});

test("state and status apply together", () => {
  const filtered = filterCompanies(companies, { state: "Kerala", status: "Active" });
  assert.equal(filtered.length > 0, true);
  assert.equal(
    filtered.every((company) => company.state === "Kerala" && company.status === "Active"),
    true,
  );
});

test("an unknown filter value matches nothing", () => {
  assert.deepEqual(filterCompanies(companies, { state: "Atlantis" }), []);
});

test("matchesFilters checks one company", () => {
  const company = companies.find((c) => c.companyNumber === "U23118KA1990PLC114796");
  assert.equal(matchesFilters(company, { state: "Karnataka", status: "Active" }), true);
  assert.equal(matchesFilters(company, { state: "Kerala" }), false);
  assert.equal(matchesFilters(company, { status: "Strike Off" }), false);
});
