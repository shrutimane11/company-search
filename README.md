# Company Search

A static search page over 600 made-up companies. It lets CAs, lawyers and business owners find a company by name, old name or company number, tolerating spelling mistakes, and tell similar companies apart.

**Demo only:** the companies are made up. This is not real MCA data.

## Run locally

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. A server is needed because the page uses JavaScript modules, which browsers block on `file://`.

## Files

- `index.html` — page shell
- `styles.css` — styles and colour variables
- `src/main.js` — page entry point
- `src/data.js` — load, parse and validate the CSV
- `src/normalize.js` — clean up names and numbers
- `tests/` — Node test runner tests (`node --test`)
- `data/companies.csv` — 600 company records (do not edit values)
- `company-search-project.md` — requirements, design and milestones

## Status

Milestone 1: the page loads, checks and normalises the company data. Search is not built yet.
