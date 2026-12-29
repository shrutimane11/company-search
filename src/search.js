import { normalizeName, normalizeNumber } from "./normalize.js";

const MAX_QUERY_LENGTH = 150;

const TIERS = {
  numberExact: 1000,
  numberPartial: 950,
  currentExact: 900,
  numberClose: 850,
  oldExact: 800,
  currentAll: 700,
  oldAll: 600,
  currentFuzzy: 500,
  oldFuzzy: 400,
};

const EXTRA_WORD_PENALTY = 5;
const TYPO_PENALTY = 15;
const ENDING_BONUS = 20;
const MISSPELT_ENDING_BONUS = 10;

export function editDistance(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i++) table[i][0] = i;
  for (let j = 0; j < cols; j++) table[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      table[i][j] = Math.min(
        table[i - 1][j] + 1,
        table[i][j - 1] + 1,
        table[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        table[i][j] = Math.min(table[i][j], table[i - 2][j - 2] + 1);
      }
    }
  }

  return table[a.length][b.length];
}

export function allowedEdits(length) {
  if (length <= 3) return 0;
  if (length <= 7) return 1;
  return 2;
}

export function search(companies, rawQuery) {
  const raw = String(rawQuery ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  if (raw === "") return [];

  const number = normalizeNumber(raw);
  if (looksLikeNumber(number)) return searchNumber(companies, number);

  const normalized = normalizeName(raw);
  const { words, ending } = stripEnding(normalized.text);
  if (words.length === 0) return [];

  const query = { words, ending };
  const results = [];

  for (const company of companies) {
    const current = scoreName(query, company.nameNormalized, "name", false);
    const old = company.oldNameNormalized
      ? scoreName(query, company.oldNameNormalized, "oldName", true)
      : null;

    const best = !current ? old : !old ? current : current.score >= old.score ? current : old;
    if (best) results.push({ company, score: best.score, matched: best.matched });
  }

  return sortResults(results);
}

function looksLikeNumber(value) {
  if (value.length === 0 || value.length > 22) return false;
  let digits = 0;
  for (const char of value) {
    if (char >= "0" && char <= "9") digits++;
  }
  return digits >= 3 && digits * 2 >= value.length;
}

function searchNumber(companies, number) {
  const results = [];

  for (const company of companies) {
    const target = company.numberNormalized;

    if (number === target) {
      results.push({ company, score: TIERS.numberExact, matched: { field: "number", kind: "exact" } });
    } else if (target.includes(number)) {
      results.push({ company, score: TIERS.numberPartial, matched: { field: "number", kind: "partial" } });
    } else if (number.length >= 12 && editDistance(number, target) <= 1) {
      results.push({ company, score: TIERS.numberClose, matched: { field: "number", kind: "close" } });
    }
  }

  return sortResults(results);
}

function stripEnding(text) {
  const words = text.split(" ").filter(Boolean);
  if (words.length === 0) return { words: [], ending: null };

  const last = words[words.length - 1];
  const limitedState = endingWordState(last, "limited");

  if (limitedState) {
    const previous = words.length > 1 ? words[words.length - 2] : "";
    const privateState = previous ? endingWordState(previous, "private") : null;

    if (privateState) {
      return {
        words: words.slice(0, -2),
        ending: {
          type: "private limited",
          exact: limitedState === "exact" && privateState === "exact",
        },
      };
    }

    return {
      words: words.slice(0, -1),
      ending: { type: "limited", exact: limitedState === "exact" },
    };
  }

  if (last.endsWith("privatelimited")) {
    return withSuffixRemoved(words, "privatelimited", { type: "private limited", exact: true });
  }
  if (last.endsWith("limited") && last.length > "limited".length) {
    return withSuffixRemoved(words, "limited", { type: "limited", exact: true });
  }

  if (endingWordState(last, "private")) {
    return { words: words.slice(0, -1), ending: { type: "private limited", exact: false } };
  }

  return { words, ending: null };
}

function withSuffixRemoved(words, suffix, ending) {
  const last = words[words.length - 1];
  const rest = last.slice(0, last.length - suffix.length);
  const remaining = rest === "" ? words.slice(0, -1) : [...words.slice(0, -1), rest];
  return { words: remaining, ending };
}

function endingWordState(word, target) {
  if (word === target) return "exact";
  if (word.length >= 2 && target.startsWith(word)) return "partial";
  if (word.length >= 4 && editDistance(word, target) <= allowedEdits(word.length)) return "misspelt";
  return null;
}

function scoreName(query, normalizedName, field, isOld) {
  const { words: nameWords, ending: nameEnding } = stripEnding(normalizedName);
  if (nameWords.length === 0) return null;

  const match = matchWords(query.words, nameWords);
  if (!match) return null;

  const sameLength = query.words.length === nameWords.length;
  let score;

  if (match.kind === "exact" && sameLength) {
    score = isOld ? TIERS.oldExact : TIERS.currentExact;
  } else if (match.kind === "exact" || match.kind === "all") {
    score = isOld ? TIERS.oldAll : TIERS.currentAll;
  } else {
    score = isOld ? TIERS.oldFuzzy : TIERS.currentFuzzy;
  }

  const extraWords = Math.max(0, nameWords.length - query.words.length);
  score -= extraWords * EXTRA_WORD_PENALTY;
  score -= match.edits * TYPO_PENALTY;

  if (query.ending && nameEnding && query.ending.type === nameEnding.type) {
    if (query.ending.exact && nameEnding.exact) {
      score += ENDING_BONUS;
    } else if (!query.ending.exact) {
      score += MISSPELT_ENDING_BONUS;
    }
  }

  const kind = match.kind === "fuzzy" || match.edits > 0 ? "close" : "exact";
  return { score, matched: { field, kind } };
}

function matchWords(queryWords, nameWords) {
  let edits = 0;
  let allExact = true;
  let allMatched = true;

  for (const queryWord of queryWords) {
    const match = matchWord(queryWord, nameWords);
    if (!match) {
      allMatched = false;
      break;
    }
    edits += match.edits;
    if (match.kind !== "exact") allExact = false;
  }

  if (allMatched) {
    if (allExact) return { kind: "exact", edits: 0 };
    return { kind: edits > 0 ? "fuzzy" : "all", edits };
  }

  if (queryWords.length > 1) {
    const glued = queryWords.join("");
    const gluedMatch = matchWord(glued, nameWords);
    if (gluedMatch) {
      return { kind: gluedMatch.edits > 0 ? "fuzzy" : "all", edits: gluedMatch.edits };
    }
  }

  const queryGlued = queryWords.join("");
  const nameGlued = nameWords.join("");
  if (queryGlued === nameGlued) return { kind: "all", edits: 0 };
  if (queryGlued.length >= 4) {
    const distance = editDistance(queryGlued, nameGlued);
    if (distance <= allowedEdits(queryGlued.length)) return { kind: "fuzzy", edits: distance };
  }

  return null;
}

function matchWord(queryWord, nameWords) {
  let best = null;

  for (const nameWord of nameWords) {
    if (queryWord === nameWord) return { kind: "exact", edits: 0 };

    if (nameWord.startsWith(queryWord)) {
      best = pickBetter(best, { kind: "prefix", edits: 0 });
      continue;
    }

    const allowed = allowedEdits(queryWord.length);
    if (allowed > 0) {
      const distance = editDistance(queryWord, nameWord);
      if (distance <= allowed) best = pickBetter(best, { kind: "fuzzy", edits: distance });
    }
  }

  return best;
}

function pickBetter(current, candidate) {
  if (!current) return candidate;
  if (candidate.edits < current.edits) return candidate;
  if (candidate.edits === current.edits && candidate.kind === "prefix" && current.kind !== "prefix") return candidate;
  return current;
}

function sortResults(results) {
  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aActive = a.company.status === "Active";
    const bActive = b.company.status === "Active";
    if (aActive !== bActive) return aActive ? -1 : 1;
    if (a.company.companyNumber < b.company.companyNumber) return -1;
    if (a.company.companyNumber > b.company.companyNumber) return 1;
    return 0;
  });
}

export function matchesFilters(company, filters = {}) {
  const { state = "", status = "" } = filters;
  if (state && company.state !== state) return false;
  if (status && company.status !== status) return false;
  return true;
}

export function filterCompanies(companies, filters = {}) {
  return companies.filter((company) => matchesFilters(company, filters));
}

export function suggestClose(companies, rawQuery, limit = 5) {
  const raw = String(rawQuery ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  if (raw === "") return [];

  const normalized = normalizeName(raw);
  const { words } = stripEnding(normalized.text);
  if (words.length === 0) return [];

  const suggestions = [];

  for (const company of companies) {
    const nameWords = stripEnding(company.nameNormalized).words;
    const oldWords = company.oldNameNormalized ? stripEnding(company.oldNameNormalized).words : [];
    const wordsInCompany = [...nameWords, ...oldWords];

    let matched = 0;
    let totalDistance = 0;

    for (const queryWord of words) {
      const tolerance = allowedEdits(queryWord.length) + 1;
      let best = Infinity;
      for (const word of wordsInCompany) {
        const distance = editDistance(queryWord, word);
        if (distance < best) best = distance;
        if (best === 0) break;
      }
      if (best <= tolerance) {
        matched++;
        totalDistance += best;
      }
    }

    if (matched > 0) suggestions.push({ company, matched, totalDistance });
  }

  suggestions.sort((a, b) => {
    if (b.matched !== a.matched) return b.matched - a.matched;
    if (a.totalDistance !== b.totalDistance) return a.totalDistance - b.totalDistance;
    if (a.company.companyNumber < b.company.companyNumber) return -1;
    if (a.company.companyNumber > b.company.companyNumber) return 1;
    return 0;
  });

  return suggestions.slice(0, limit).map((entry) => entry.company);
}
