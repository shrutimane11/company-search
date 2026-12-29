import { loadCompanies } from "./data.js";

document.documentElement.dataset.appReady = "true";

const status = document.getElementById("status");

async function start() {
  try {
    const { companies, problems } = await loadCompanies("data/companies.csv");

    if (companies.length === 0 && problems.length > 0) {
      status.textContent = problems[0].message;
      return;
    }

    let message = `Loaded ${companies.length} companies`;
    if (problems.length > 0) {
      message += `. ${problems.length} row${problems.length === 1 ? "" : "s"} skipped: `;
      message += problems.map((problem) => `line ${problem.line}: ${problem.message}`).join("; ");
    }
    status.textContent = message;
  } catch (error) {
    status.textContent = error.message;
  }
}

start();
