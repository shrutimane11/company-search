import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCompanies } from "../src/data.js";
import { search, editDistance, suggestClose } from "../src/search.js";

const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
const { companies, problems } = parseCompanies(csv);

const numbers = (results) => results.map((result) => result.company.companyNumber);

const KAVERIYA_TRADING = [
  "U36548UP1993PTC155348",
  "U80190KA2024PTC165760",
  "U34950MH2019PTC101370",
  "U50182KA1985PTC129592",
  "U66002MH2011PTC161650",
  "U63583TN2003PTC100274",
];

test("data loaded for search tests", () => {
  assert.equal(companies.length, 600);
  assert.deepEqual(problems, []);
});

test("section 9: Kaveriya Tradng pvt ltd returns the six Kaveriya Trading companies", () => {
  const results = search(companies, "Kaveriya Tradng pvt ltd");

  assert.deepEqual(numbers(results).slice(0, 6), KAVERIYA_TRADING);
  assert.equal(results.length, 6);
  assert.equal(results[5].company.name, "Kaveriya Trading India Private Limited");
  assert.equal(
    results.slice(0, 5).every((result) => result.company.name === "Kaveriya Trading Private Limited"),
    true,
  );

  const csvRows = companies
    .filter((company) => company.name.startsWith("Kaveriya Trading"))
    .map((company) => company.companyNumber)
    .sort();
  assert.deepEqual(csvRows, [...KAVERIYA_TRADING].sort());
});

test("section 9: Harbourly Trading puts the current name above the old name", () => {
  const results = search(companies, "Harbourly Trading");

  assert.deepEqual(numbers(results), ["U23118KA1990PLC114796", "U98736TG2000PTC157129"]);
  assert.equal(results[0].score, 900);
  assert.deepEqual(results[0].matched, { field: "name", kind: "exact" });
  assert.equal(results[1].score, 800);
  assert.deepEqual(results[1].matched, { field: "oldName", kind: "exact" });
});

test("section 9: blue peak returns the 25 Bluepeak companies", () => {
  const results = search(companies, "blue peak");

  assert.equal(results.length, 25);
  assert.equal(
    results.every((result) =>
      `${result.company.name} ${result.company.oldName}`.toLowerCase().includes("bluepeak"),
    ),
    true,
  );
});

test("section 9: a full company number returns exactly that company first", () => {
  const results = search(companies, "U23118KA1990PLC114796");

  assert.equal(results.length, 1);
  assert.equal(results[0].company.companyNumber, "U23118KA1990PLC114796");
  assert.deepEqual(results[0].matched, { field: "number", kind: "exact" });
  assert.equal(results[0].score, 1000);
});

test("section 9: zzzzqqq finds nothing", () => {
  assert.deepEqual(search(companies, "zzzzqqq"), []);
});

test("section 9: a 200-character input does not throw", () => {
  const results = search(companies, "a".repeat(200));
  assert.equal(Array.isArray(results), true);
});

test("a swapped pair of neighbouring letters counts as one edit", () => {
  assert.equal(editDistance("trdaing", "trading"), 1);
  assert.equal(editDistance("ab", "ba"), 1);
  assert.equal(editDistance("abc", "axc"), 1);
  assert.equal(editDistance("abc", "xyz"), 3);

  const results = search(companies, "Kaveriya trdaing");
  assert.deepEqual(numbers(results).slice(0, 6), KAVERIYA_TRADING);
});

test("joined query words match a spaced name: bluepeaktrading", () => {
  const results = search(companies, "bluepeaktrading");

  assert.deepEqual(numbers(results).slice(0, 2), ["U15116WB1993PTC101096", "U97771WB2000PTC128496"]);
  assert.equal(results[0].company.name, "Bluepeak Trading Private Limited");
});

test("glued endings are removed: bluepeaktradingprivatelimited", () => {
  const results = search(companies, "bluepeaktradingprivatelimited");

  assert.deepEqual(numbers(results).slice(0, 2), ["U15116WB1993PTC101096", "U97771WB2000PTC128496"]);
  assert.equal(results[0].company.name, "Bluepeak Trading Private Limited");
});

test("a partly typed ending does not empty the results", () => {
  const lim = search(companies, "Harbourly Trading Lim");
  assert.deepEqual(numbers(lim), ["U23118KA1990PLC114796", "U98736TG2000PTC157129"]);

  const privateOnly = search(companies, "Kaveriya Trading Private");
  assert.deepEqual(numbers(privateOnly).slice(0, 6), KAVERIYA_TRADING);
});

test("a 22-character number with one extra character is a close number match", () => {
  for (const query of ["U23118KA1990PLC114796X", "U23118KAX1990PLC114796"]) {
    const results = search(companies, query);
    assert.equal(results[0].company.companyNumber, "U23118KA1990PLC114796");
    assert.deepEqual(results[0].matched, { field: "number", kind: "close" });
    assert.equal(results[0].score, 850);
  }
});

test("company numbers typed with spaces are recognised", () => {
  const exact = search(companies, "U23118 KA 1990 PLC 114796");
  assert.equal(exact[0].company.companyNumber, "U23118KA1990PLC114796");
  assert.deepEqual(exact[0].matched, { field: "number", kind: "exact" });

  const partial = search(companies, "u23118 ka");
  assert.equal(partial[0].company.companyNumber, "U23118KA1990PLC114796");
  assert.deepEqual(partial[0].matched, { field: "number", kind: "partial" });
  assert.equal(partial[0].score, 950);
});

test("misspelt endings are ignored for matching", () => {
  const results = search(companies, "Kaveriya Trading Privte Limted");
  assert.deepEqual(numbers(results).slice(0, 6), KAVERIYA_TRADING);
});

test("a typo inside the ending word still leaves the ending ignored", () => {
  const results = search(companies, "Tarangini Agro India Private lLimited");
  assert.equal(results[0].company.companyNumber, "U76544GJ1992PTC109590");
  assert.equal(results[0].company.name, "Tarangini Agro India Private Limited");
});

test("a misspelt ending ranks the company with the same ending style higher", () => {
  const limited = search(companies, "Udayan Healthcare Liited");
  assert.equal(limited[0].company.companyNumber, "U36867UP2001PLC136990");
  assert.equal(limited[0].company.name, "Udayan Healthcare Limited");
  assert.equal(limited[0].score, 910);
  assert.equal(limited[1].company.name, "Udayan Healthcare Limited");
  assert.equal(limited[2].company.name, "Udayan Healthcare Private Limited");
  assert.equal(limited[2].score, 900);

  const privateLimited = search(companies, "Udayan Healthcare Prvate Limited");
  assert.equal(privateLimited[0].company.companyNumber, "U77644KL2022PTC152334");
  assert.equal(privateLimited[0].company.name, "Udayan Healthcare Private Limited");
  assert.equal(privateLimited[0].score, 910);
  assert.equal(privateLimited[2].company.name, "Udayan Healthcare Limited");
  assert.equal(privateLimited[2].score, 900);
});

test("missing-space query with brackets still finds the company", () => {
  const results = search(companies, "GirnarInfra(India)Limited");
  assert.equal(results[0].company.companyNumber, "U75355DL2019PLC103562");
  assert.equal(results[0].company.name, "Girnar Infra (India) Limited");
});

test("an exact Limited ending ranks above Private Limited", () => {
  const results = search(companies, "Udayan Healthcare Limited");

  assert.deepEqual(numbers(results).slice(0, 4), [
    "U36867UP2001PLC136990",
    "U42279DL2015PLC104384",
    "U77644KL2022PTC152334",
    "U31713TG2013PTC153841",
  ]);
  assert.equal(results[0].company.name, "Udayan Healthcare Limited");
  assert.equal(results[2].company.name, "Udayan Healthcare Private Limited");
  assert.equal(results[0].score, 920);
  assert.equal(results[2].score, 900);
  assert.equal(results[4].company.companyNumber, "U86586MH2014PLC102740");
  assert.deepEqual(results[4].matched, { field: "oldName", kind: "exact" });
});

test("an exact Private Limited ending ranks above Limited", () => {
  const results = search(companies, "Udayan Healthcare Private Limited");

  assert.deepEqual(numbers(results).slice(0, 4), [
    "U77644KL2022PTC152334",
    "U31713TG2013PTC153841",
    "U36867UP2001PLC136990",
    "U42279DL2015PLC104384",
  ]);
  assert.equal(results[0].company.name, "Udayan Healthcare Private Limited");
  assert.equal(results[2].company.name, "Udayan Healthcare Limited");
});

test("a query of only endings returns nothing", () => {
  assert.deepEqual(search(companies, "Private Limited"), []);
});

test("common words only match companies that have them", () => {
  const results = search(companies, "Trading");

  assert.equal(results.length > 0, true);
  assert.equal(
    results.every((result) =>
      `${result.company.nameNormalized} ${result.company.oldNameNormalized}`.includes(" trading"),
    ),
    true,
  );
  assert.equal(numbers(results).includes("U25734RJ2017PTC138634"), false);
});

test("word order does not matter", () => {
  assert.deepEqual(
    numbers(search(companies, "trading kaveriya")),
    numbers(search(companies, "kaveriya trading")),
  );
});

test("identical names are ordered by company number every time", () => {
  const first = search(companies, "Indrayani Chemicals Private Limited");
  const second = search(companies, "Indrayani Chemicals Private Limited");

  assert.deepEqual(numbers(first).slice(0, 3), [
    "U28295RJ2014PTC169596",
    "U56674RJ1991PTC160417",
    "U92391RJ2004PTC176994",
  ]);
  assert.deepEqual(numbers(first), numbers(second));
});

test("equal scores put Active companies first, then order by company number", () => {
  const results = search(companies, "Sahyadriya Healthcare Private Limited");

  assert.deepEqual(numbers(results), [
    "U77904TG2017PTC148772",
    "U17981RJ2009PTC100822",
    "U29020RJ1998PTC111234",
  ]);
  assert.equal(results[0].company.status, "Active");
  assert.equal(results[0].score, 920);
  assert.equal(results[1].score, 920);
  assert.equal(results[2].score, 920);
});

test("close names work when the first word is misspelt beyond direct matching", () => {
  assert.deepEqual(search(companies, "Kvvriya Tradng"), []);

  const suggestions = suggestClose(companies, "Kvvriya Tradng");
  assert.equal(suggestions.length, 5);
  assert.equal(
    suggestions.every((company) => company.name.startsWith("Kaveriya Trading")),
    true,
  );
});

test("close names finds nothing for gibberish", () => {
  assert.deepEqual(suggestClose(companies, "zzzzqqq"), []);
  assert.deepEqual(suggestClose(companies, "Private Limited"), []);
});
