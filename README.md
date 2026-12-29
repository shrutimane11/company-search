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

- `index.html` — page markup
- `styles.css` — section 11 design (stripes, band, double borders, cards, phone rules)
- `src/main.js` — page wiring: controls, URL, search → filter → render
- `src/ui.js` — result cards and empty/no-match views (`textContent` only)
- `src/url.js` — read and write `?q=&state=&status=`
- `src/data.js` — load, parse and validate the CSV
- `src/normalize.js` — clean up names and numbers
- `src/search.js` — match, rank, filter and close-name suggestions (no page code)
- `scripts/typo-audit.js` — typo audit over all 600 names
- `tests/` — Node test runner tests (`node --test`)
- `data/companies.csv` — 600 company records (do not edit values)
- `fonts/soria-font.ttf` — Soria, used for the page title; licence in `fonts/SIL Open Font License.txt`
- `company-search-project.md` — requirements, design and milestones

## Credits

Title font: Soria, used under the SIL Open Font License 1.1 (see `fonts/SIL Open Font License.txt`).

## Status

Milestone 3: search page with cards, filters and shareable URL. Error state and final mobile/keyboard pass come in milestone 4.
