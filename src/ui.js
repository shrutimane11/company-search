const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso) {
  const [year, month, day] = iso.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function formatCapital(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatReason(matched) {
  if (!matched) return "";
  if (matched.field === "number") {
    return matched.kind === "close" ? "Close company number" : "Matched company number";
  }
  if (matched.field === "oldName") {
    return matched.kind === "close" ? "Close spelling of old name" : "Matched old name";
  }
  return matched.kind === "close" ? "Close spelling of company name" : "Matched name";
}

function statusModifier(status) {
  return `status-${status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function fact(label, value) {
  const wrapper = document.createElement("div");
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = label;
  dd.textContent = value;
  wrapper.append(dt, dd);
  return wrapper;
}

export function createCard(result) {
  const { company, matched } = result;
  const card = document.createElement("li");
  card.className = "card";

  const name = document.createElement("h2");
  name.className = "card-name";
  name.textContent = company.name;
  card.append(name);

  if (matched) {
    const reason = document.createElement("p");
    reason.className = "card-reason";
    reason.textContent = formatReason(matched);
    card.append(reason);
  }

  if (company.oldName) {
    const oldName = document.createElement("p");
    oldName.className = "card-old";
    oldName.textContent = `Formerly: ${company.oldName}`;
    card.append(oldName);
  }

  const facts = document.createElement("dl");
  facts.className = "card-facts";
  facts.append(fact("Company number", company.companyNumber));
  facts.append(fact("State", company.state));
  facts.append(fact("Incorporated", formatDate(company.incorporated)));

  const statusWrapper = document.createElement("div");
  const statusLabel = document.createElement("dt");
  const statusValue = document.createElement("dd");
  const chip = document.createElement("span");
  statusLabel.textContent = "Status";
  chip.className = `status-chip ${statusModifier(company.status)}`;
  chip.textContent = company.status;
  statusValue.append(chip);
  statusWrapper.append(statusLabel, statusValue);
  facts.append(statusWrapper);

  facts.append(fact("Paid-up capital", formatCapital(company.paidUpCapitalInr)));
  card.append(facts);

  return card;
}

export function renderCards(list, results) {
  list.replaceChildren(...results.map(createCard));
}

export function renderExamples(container, examples, onPick) {
  const intro = document.createElement("p");
  intro.className = "examples-intro";
  intro.textContent = "Search by company name, old name or company number. Try for example:";

  const row = document.createElement("div");
  row.className = "examples-row";
  for (const example of examples) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "example";
    button.textContent = example;
    button.addEventListener("click", () => onPick(example));
    row.append(button);
  }

  container.replaceChildren(intro, row);
}

export function renderLoadError(container, { message, onRetry }) {
  const heading = document.createElement("h2");
  heading.textContent = "Couldn't load the company list";

  const hint = document.createElement("p");
  hint.textContent = "Check your connection, then try again.";

  const detail = document.createElement("p");
  detail.className = "load-error-detail";
  detail.textContent = message;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "retry-button";
  button.textContent = "Try again";
  button.addEventListener("click", onRetry);

  container.replaceChildren(heading, hint, detail, button);
}

export function renderNoMatch(container, { query, closeNames, onPick, filtersActive, onClearFilters }) {
  const heading = document.createElement("h2");
  heading.textContent = `No companies match “${query}”`;

  const hint = document.createElement("p");
  hint.textContent = "Check the company number, or try fewer words or a different spelling.";

  const parts = [heading, hint];

  if (filtersActive) {
    const filterRow = document.createElement("p");
    filterRow.append("Filters are active. ");
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "link-button";
    clear.textContent = "Clear filters";
    clear.addEventListener("click", onClearFilters);
    filterRow.append(clear);
    parts.push(filterRow);
  }

  if (closeNames.length > 0) {
    const label = document.createElement("p");
    label.className = "close-label";
    label.textContent = "Close names:";

    const list = document.createElement("ul");
    list.className = "close-list";
    for (const company of closeNames) {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "close-button";
      button.textContent = `${company.name} — ${company.state}`;
      button.addEventListener("click", () => onPick(company.name));
      item.append(button);
      list.append(item);
    }

    parts.push(label, list);
  }

  container.replaceChildren(...parts);
}
