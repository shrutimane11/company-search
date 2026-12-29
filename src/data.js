import { normalizeName, normalizeNumber } from "./normalize.js";

export const COLUMNS = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
];

const NUMBER_PATTERN = /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function loadCompanies(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load company data (HTTP ${response.status})`);
  }
  return parseCompanies(await response.text());
}

export function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\r" || char === "\n") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  while (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === "") {
    rows.pop();
  }

  return rows;
}

export function parseCompanies(csvText) {
  const rows = parseCsv(csvText);
  const header = rows[0] ? rows[0].map((value) => value.trim()) : [];

  const headerMatches =
    header.length === COLUMNS.length && header.every((value, index) => value === COLUMNS[index]);

  if (!headerMatches) {
    return {
      companies: [],
      problems: [{ line: 1, message: `Unexpected header. Expected: ${COLUMNS.join(", ")}` }],
    };
  }

  const companies = [];
  const problems = [];
  const seenNumbers = new Set();

  for (let i = 1; i < rows.length; i++) {
    const line = i + 1;
    const fields = rows[i].map((value) => value.trim());
    const problem = checkRow(fields, seenNumbers);

    if (problem) {
      problems.push({ line, message: problem });
      continue;
    }

    const [number, name, oldName, state, incorporated, status, capital] = fields;
    const normalizedName = normalizeName(name);
    const normalizedOldName = normalizeName(oldName);

    seenNumbers.add(number);
    companies.push({
      companyNumber: number,
      name,
      oldName,
      state,
      incorporated,
      status,
      paidUpCapitalInr: Number(capital),
      numberNormalized: normalizeNumber(number),
      nameNormalized: normalizedName.text,
      nameWords: normalizedName.words,
      oldNameNormalized: normalizedOldName.text,
      oldNameWords: normalizedOldName.words,
    });
  }

  return { companies, problems };
}

function checkRow(fields, seenNumbers) {
  if (fields.length !== COLUMNS.length) {
    return `expected ${COLUMNS.length} fields, found ${fields.length}`;
  }

  const [number, name, , state, incorporated, status, capital] = fields;

  if (number === "") return "missing company number";
  if (!NUMBER_PATTERN.test(number)) return "company number is not in the expected 21-character format";
  if (name === "") return "missing name";
  if (state === "") return "missing state";
  if (!isRealDate(incorporated)) return "incorporated date is missing or not a real YYYY-MM-DD date";
  if (status === "") return "missing status";
  if (!/^\d+$/.test(capital)) return "paid-up capital is not a number";
  if (seenNumbers.has(number)) return `duplicate company number ${number}`;

  return null;
}

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
