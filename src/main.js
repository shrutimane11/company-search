import { loadCompanies } from "./data.js";
import { search, filterCompanies, matchesFilters, suggestClose } from "./search.js";
import { readParams, buildQuery } from "./url.js";
import * as ui from "./ui.js";

const PAGE_SIZE = 20;
const MAX_INPUT_LENGTH = 150;
const EXAMPLES = [
  "Kaveriya Trading",
  "Harbourly Trading",
  "blue peak",
  "U23118KA1990PLC114796",
  "Udayan Healthcare",
];

const form = document.getElementById("search-form");
const queryInput = document.getElementById("query");
const stateSelect = document.getElementById("state");
const statusSelect = document.getElementById("status");
const clearButton = document.getElementById("clear");
const loadErrorSection = document.getElementById("load-error");
const dataWarning = document.getElementById("data-warning");
const summary = document.getElementById("summary");
const examplesSection = document.getElementById("examples");
const noMatchSection = document.getElementById("no-match");
const resultsList = document.getElementById("results");
const showMoreButton = document.getElementById("show-more");

let companies = [];
let loaded = false;
let initialised = false;
let currentResults = [];
let shownCount = PAGE_SIZE;

document.documentElement.dataset.appReady = "true";

async function start({ focusAfterRetry = false } = {}) {
  loadErrorSection.hidden = true;
  summary.textContent = "Loading companies…";

  try {
    const result = await loadCompanies("data/companies.csv");

    if (result.companies.length === 0 && result.problems.length > 0) {
      throw new Error(result.problems[0].message);
    }

    companies = result.companies;
    loaded = true;
    buildSelects();

    if (result.problems.length > 0) {
      dataWarning.textContent = `${result.problems.length} row${result.problems.length === 1 ? "" : "s"} skipped: ${result.problems
        .map((problem) => `line ${problem.line}: ${problem.message}`)
        .join("; ")}`;
      dataWarning.hidden = false;
    }

    if (!initialised) {
      initialised = true;
      const params = readParams(window.location.search);
      queryInput.value = params.q.slice(0, MAX_INPUT_LENGTH);
      setSelectValue(stateSelect, params.state);
      setSelectValue(statusSelect, params.status);
    }

    summary.textContent = "";
    run();

    if (focusAfterRetry) queryInput.focus();
  } catch (error) {
    loaded = false;
    summary.textContent = "";
    examplesSection.hidden = true;
    noMatchSection.hidden = true;
    currentResults = [];
    renderList();
    ui.renderLoadError(loadErrorSection, {
      message: error.message,
      onRetry: () => start({ focusAfterRetry: true }),
    });
    if (focusAfterRetry) loadErrorSection.querySelector(".retry-button").focus();
  }
}

function buildSelects() {
  fillSelect(stateSelect, [...new Set(companies.map((company) => company.state))].sort(), "All states");
  fillSelect(statusSelect, [...new Set(companies.map((company) => company.status))].sort(), "All statuses");
}

function fillSelect(select, values, allLabel) {
  const options = [];
  const all = document.createElement("option");
  all.value = "";
  all.textContent = allLabel;
  options.push(all);

  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    options.push(option);
  }

  select.replaceChildren(...options);
}

function setSelectValue(select, value) {
  const exists = [...select.options].some((option) => option.value === value);
  select.value = exists ? value : "";
}

function clearFilters() {
  stateSelect.value = "";
  statusSelect.value = "";
  run();
  stateSelect.focus();
}

function appendClearFilters() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "link-button";
  button.textContent = "Clear filters";
  button.addEventListener("click", clearFilters);
  summary.append(button);
}

function showExamples() {
  examplesSection.hidden = false;
  ui.renderExamples(examplesSection, EXAMPLES, (text) => {
    queryInput.value = text;
    queryInput.focus();
    run();
  });
}

function renderList() {
  ui.renderCards(resultsList, currentResults.slice(0, shownCount));

  const remaining = currentResults.length - shownCount;
  showMoreButton.hidden = remaining <= 0;
  showMoreButton.textContent = `Show more (${remaining} left)`;
}

function run() {
  if (!loaded) return;

  const query = queryInput.value.slice(0, MAX_INPUT_LENGTH).trim();
  const state = stateSelect.value;
  const status = statusSelect.value;
  const filters = { state, status };
  const filtersActive = Boolean(state || status);

  history.replaceState(null, "", `${location.pathname}${buildQuery({ q: query, state, status })}`);

  shownCount = PAGE_SIZE;
  summary.replaceChildren();
  noMatchSection.hidden = true;
  examplesSection.hidden = true;

  if (query === "") {
    if (!filtersActive) {
      currentResults = [];
      renderList();
      showExamples();
      return;
    }

    const filtered = filterCompanies(companies, filters);
    currentResults = filtered.map((company) => ({ company, score: null, matched: null }));

    if (currentResults.length === 0) {
      summary.textContent = "No companies match these filters. ";
      appendClearFilters();
    } else {
      summary.textContent = `${currentResults.length} ${currentResults.length === 1 ? "company" : "companies"}`;
    }

    renderList();
    return;
  }

  const allMatches = search(companies, query);
  const shown = allMatches.filter((result) => matchesFilters(result.company, filters));

  if (allMatches.length === 0) {
    summary.textContent = `No companies match “${query}”.`;
    currentResults = [];
    renderList();
    ui.renderNoMatch(noMatchSection, {
      query,
      closeNames: suggestClose(companies, query),
      onPick: (text) => {
        queryInput.value = text.slice(0, MAX_INPUT_LENGTH);
        queryInput.focus();
        run();
      },
      filtersActive,
      onClearFilters: clearFilters,
    });
    noMatchSection.hidden = false;
    return;
  }

  if (shown.length === 0) {
    summary.textContent = `${allMatches.length} ${allMatches.length === 1 ? "match" : "matches"} without filters, all hidden by the current filters. `;
    appendClearFilters();
    currentResults = [];
    renderList();
    return;
  }

  currentResults = shown;
  summary.textContent = `${shown.length} ${shown.length === 1 ? "match" : "matches"} for “${query}”`;
  if (shown.length < allMatches.length) {
    summary.append(` — ${allMatches.length} without filters. `);
    appendClearFilters();
  }
  renderList();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  run();
});

queryInput.addEventListener("input", run);
stateSelect.addEventListener("change", run);
statusSelect.addEventListener("change", run);

clearButton.addEventListener("click", () => {
  queryInput.value = "";
  stateSelect.value = "";
  statusSelect.value = "";
  run();
});

showMoreButton.addEventListener("click", () => {
  shownCount += PAGE_SIZE;
  renderList();
});

start();
