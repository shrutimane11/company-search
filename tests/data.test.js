import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCsv, parseCompanies, COLUMNS } from "../src/data.js";

const HEADER = COLUMNS.join(",");
const GOOD_ROW =
  "U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000";
const OTHER_ROW =
  "U26441RJ1988PLC100137,Bluepeak Infra India Limited,,Rajasthan,1988-03-18,Active,1500000";

test("parseCsv handles quoted commas, escaped quotes and quoted newlines", () => {
  const text = 'a,"b,c","say ""hi"""\n"two\nlines",e,f\n';
  assert.deepEqual(parseCsv(text), [
    ["a", "b,c", 'say "hi"'],
    ["two\nlines", "e", "f"],
  ]);
});

test("parseCsv handles CRLF, a byte-order mark and a blank last line", () => {
  const text = "\uFEFFa,b\r\n1,2\r\n\r\n";
  assert.deepEqual(parseCsv(text), [
    ["a", "b"],
    ["1", "2"],
  ]);
});

test("real data: 600 companies load with no problems", () => {
  const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
  const { companies, problems } = parseCompanies(csv);

  assert.equal(companies.length, 600);
  assert.deepEqual(problems, []);
  assert.equal(new Set(companies.map((c) => c.companyNumber)).size, 600);
});

test("real data: old names are normalised", () => {
  const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
  const { companies } = parseCompanies(csv);
  const company = companies.find((c) => c.companyNumber === "U98736TG2000PTC157129");

  assert.equal(company.oldName, "Harbourly Trading Pvt Ltd");
  assert.equal(company.oldNameNormalized, "harbourly trading private limited");
  assert.deepEqual(company.oldNameWords, ["harbourly", "trading", "private", "limited"]);
});

test("real data: (India) becomes a plain india word", () => {
  const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
  const { companies } = parseCompanies(csv);
  const company = companies.find((c) => c.companyNumber === "U75355DL2019PLC103562");

  assert.equal(company.nameNormalized, "girnar infra india limited");
  assert.ok(company.nameWords.includes("india"));
});

test("a row with a missing name is skipped and reported", () => {
  const csv = [HEADER, "U63241UP2023PTC100000,,,Uttar Pradesh,2023-07-22,Active,100", GOOD_ROW].join("\n");
  const { companies, problems } = parseCompanies(csv);

  assert.equal(companies.length, 1);
  assert.equal(companies[0].companyNumber, "U63241UP2023PTC100000");
  assert.deepEqual(problems, [{ line: 2, message: "missing name" }]);
});

test("a row with the wrong field count is skipped and reported", () => {
  const csv = [HEADER, "U63241UP2023PTC100000,Chandika Textiles Private Limited,Uttar Pradesh", GOOD_ROW].join("\n");
  const { companies, problems } = parseCompanies(csv);

  assert.equal(companies.length, 1);
  assert.deepEqual(problems, [{ line: 2, message: "expected 7 fields, found 3" }]);
});

test("a row with an impossible date is skipped and reported", () => {
  const csv = [
    HEADER,
    "U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-02-30,Strike Off,14200000",
  ].join("\n");
  const { companies, problems } = parseCompanies(csv);

  assert.equal(companies.length, 0);
  assert.equal(problems.length, 1);
  assert.match(problems[0].message, /date/);
});

test("a duplicate company number keeps the first row and reports the second", () => {
  const csv = [HEADER, GOOD_ROW, GOOD_ROW.replace("Chandika Textiles Private Limited", "Chandika Textiles India Private Limited")].join("\n");
  const { companies, problems } = parseCompanies(csv);

  assert.equal(companies.length, 1);
  assert.equal(companies[0].name, "Chandika Textiles Private Limited");
  assert.deepEqual(problems, [{ line: 3, message: "duplicate company number U63241UP2023PTC100000" }]);
});

test("a wrong header gives one clear error and loads no rows", () => {
  const csv = ["number,name,old_name,state,incorporated,status,paid_up_capital_inr", GOOD_ROW, OTHER_ROW].join("\n");
  const { companies, problems } = parseCompanies(csv);

  assert.equal(companies.length, 0);
  assert.equal(problems.length, 1);
  assert.equal(problems[0].line, 1);
  assert.match(problems[0].message, /^Unexpected header\. Expected: company_number, name/);
});

test("quoted fields with commas and a blank old name still load", () => {
  const csv = [
    HEADER,
    'U63241UP2023PTC100000,"Chandika Textiles, Private Limited",,Uttar Pradesh,2023-07-22,Strike Off,14200000',
    OTHER_ROW,
  ].join("\r\n");
  const { companies, problems } = parseCompanies(csv + "\r\n");

  assert.deepEqual(problems, []);
  assert.equal(companies.length, 2);
  assert.equal(companies[0].name, "Chandika Textiles, Private Limited");
  assert.equal(companies[0].oldName, "");
});
