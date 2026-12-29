# Company Search

A static search page over 600 made-up companies. It lets CAs, lawyers and business owners find a company by name, old name or company number, tolerating spelling mistakes, and tell similar companies apart.

**Demo only:** the companies are made up. This is not real MCA data.

## Run locally

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. A server is needed because the page uses JavaScript modules, which browsers block on `file://`.

## Tests and typo audit

```sh
node --test
node scripts/typo-audit.js
```

The audit adds a typo to all 600 names (fixed seed 42), plus missing-space and swapped-letter versions, and prints top-1 and top-3 hit rates and every miss.

## Files

- `index.html` — page shell
- `styles.css` — styles and colour variables
- `src/main.js` — page entry point
- `src/data.js` — load, parse and validate the CSV
- `src/normalize.js` — clean up names and numbers
- `src/search.js` — match and rank (no page code)
- `scripts/typo-audit.js` — typo audit over all 600 names
- `tests/` — Node test runner tests (`node --test`)
- `data/companies.csv` — 600 company records (do not edit values)
- `company-search-project.md` — requirements, design and milestones

## Status

Milestone 2: search and ranking are built and tested. The page does not show results yet.
