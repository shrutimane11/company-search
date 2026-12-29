import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseCompanies } from "../src/data.js";
import { search } from "../src/search.js";

export const SEED = 42;

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWordIndex(words, rng, minLength) {
  const candidates = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i].length >= minLength) candidates.push(i);
  }
  if (candidates.length === 0) return -1;
  return candidates[Math.floor(rng() * candidates.length)];
}

export function addTypo(name, rng) {
  const words = name.split(" ");
  const index = pickWordIndex(words, rng, 4);
  if (index < 0) return name;

  const word = words[index];
  const position = Math.floor(rng() * word.length);
  const operation = Math.floor(rng() * 3);
  let changed;

  if (operation === 0) {
    changed = word.slice(0, position) + word.slice(position + 1);
  } else if (operation === 1) {
    let letter = LETTERS[Math.floor(rng() * LETTERS.length)];
    if (letter === word[position].toLowerCase()) letter = LETTERS[(LETTERS.indexOf(letter) + 1) % LETTERS.length];
    changed = word.slice(0, position) + letter + word.slice(position + 1);
  } else {
    const letter = LETTERS[Math.floor(rng() * LETTERS.length)];
    changed = word.slice(0, position) + letter + word.slice(position);
  }

  words[index] = changed;
  return words.join(" ");
}

export function swapNeighbours(name, rng) {
  const words = name.split(" ");
  const swappable = [];

  for (let i = 0; i < words.length; i++) {
    if (words[i].length < 4) continue;
    for (let p = 0; p < words[i].length - 1; p++) {
      if (words[i][p] !== words[i][p + 1]) swappable.push({ i, p });
    }
  }

  if (swappable.length === 0) return name;

  const { i, p } = swappable[Math.floor(rng() * swappable.length)];
  const word = words[i];
  words[i] = word.slice(0, p) + word[p + 1] + word[p] + word.slice(p + 2);
  return words.join(" ");
}

export function removeSpaces(name) {
  return name.replaceAll(" ", "");
}

export function buildAuditQueries(companies, seed = SEED) {
  const rng = createRandom(seed);
  const typo = companies.map((company) => ({ company, query: addTypo(company.name, rng) }));
  const missingSpaces = companies.map((company) => ({ company, query: removeSpaces(company.name) }));
  const swapped = companies.map((company) => ({ company, query: swapNeighbours(company.name, rng) }));
  return { typo, missingSpaces, swapped };
}

function sameName(a, b) {
  return a.nameNormalized === b.nameNormalized;
}

export function runCategory(companies, entries) {
  let top1 = 0;
  let top3 = 0;
  const top1Misses = [];
  const top3Misses = [];

  for (const { company, query } of entries) {
    const results = search(companies, query);
    const hit1 = results.length > 0 && sameName(results[0].company, company);
    const hit3 = results.slice(0, 3).some((result) => sameName(result.company, company));

    if (hit1) top1++;
    else top1Misses.push({ company, query, first: results[0] || null });

    if (hit3) top3++;
    else top3Misses.push({ company, query, top: results.slice(0, 3) });
  }

  return { total: entries.length, top1, top3, top1Misses, top3Misses };
}

function formatPercent(part, total) {
  return `${((part / total) * 100).toFixed(1)}%`;
}

function formatResult(result) {
  return `${result.company.companyNumber} ${result.company.name} [${result.matched.field}/${result.matched.kind} ${result.score}]`;
}

function printCategory(title, stats) {
  console.log(`\n== ${title} ==`);
  console.log(`top 1: ${stats.top1}/${stats.total} (${formatPercent(stats.top1, stats.total)})`);
  console.log(`top 3: ${stats.top3}/${stats.total} (${formatPercent(stats.top3, stats.total)})`);

  console.log(`top-1 misses: ${stats.top1Misses.length}`);
  for (const miss of stats.top1Misses) {
    const first = miss.first ? formatResult(miss.first) : "(no results)";
    console.log(`  target: ${miss.company.companyNumber} | ${miss.company.name}`);
    console.log(`  query:  ${miss.query}`);
    console.log(`  first:  ${first}`);
  }

  console.log(`top-3 misses: ${stats.top3Misses.length}`);
  for (const miss of stats.top3Misses) {
    console.log(`  target: ${miss.company.companyNumber} | ${miss.company.name}`);
    console.log(`  query:  ${miss.query}`);
    const top = miss.top.map(formatResult);
    console.log(`  top 3:  ${top.length > 0 ? top.join(" | ") : "(no results)"}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const csv = readFileSync(new URL("../data/companies.csv", import.meta.url), "utf8");
  const { companies } = parseCompanies(csv);
  const { typo, missingSpaces, swapped } = buildAuditQueries(companies, SEED);

  console.log(`Typo audit: ${companies.length} names, seed ${SEED}`);
  printCategory("one typo in full name", runCategory(companies, typo));
  printCategory("missing spaces", runCategory(companies, missingSpaces));
  printCategory("swapped neighbours", runCategory(companies, swapped));
}
