# Company Search 🔍

**Type it roughly. Find the right company.**

People rarely type a company's name the way it is registered. This page finds it anyway, by name, old name or company number, across 600 made-up companies.

**[Open the live page](https://shrutimane11.github.io/company-search/)**

![Company Search page](image.png)

## Try these

| Type this | What happens |
|---|---|
| `vasundhara packging` | Finds Vasundhra Packaging despite two spelling mistakes |
| `Everline Foods` | Finds Quillon Agro India by its old name |
| `Devgiri Agro` | Shows two companies with identical names in one state, told apart by number and date |
| `U23118 KA 1990 PLC 114796` | Reads a company number, even with spaces |
| `Kvvriya Tradng` | Too misspelt to match, so it suggests close names |

You can also filter by state and status, and share a search by copying the page address.

## How it works

```mermaid
flowchart LR
  A[Company CSV] --> B[Check and clean] --> D[Match and rank]
  C[What you type] --> D
  D --> E[Filter] --> F[Result cards]
```

Ranking, from strongest to weakest:

1. Company number
2. Current name
3. Old name
4. Partial or misspelt matches

"Pvt Ltd" and "Private Limited" mean the same thing. An exact ending still counts, so "Limited" and "Private Limited" companies are not mixed up. When scores are equal, active companies come first.

## Choices I made

| Choice | Why | Instead of |
|---|---|---|
| Plain HTML, CSS and JavaScript | No build step, easy to read and change | A framework |
| Search in the browser | 600 records need no server | Backend and database |
| My project's own matching rules | They handle old names and company endings, and can be explained | A fuzzy search library |
| Text added with `textContent` | Typed or CSV text cannot run as code | HTML strings |

## Run it

```bash
python -m http.server 8000          # then open http://localhost:8000
node --test                         # tests
node scripts/typo-audit.js          # typo check over all 600 names
```

## How well it handles typos

A script damages each of the 600 names in three ways: one typo, missing spaces and swapped letters. In the latest run the right name came first every time, and all 59 tests passed.

These are computer-made mistakes, not real users' searches, so treat the result as a check, not a promise.

## Limits

- The data is made up. It is not real MCA data.
- Millions of companies would need search on a server.
- Heavily misspelt names may only appear as suggestions.

## How I used AI

I used AI to plan, write and review this project. [`ai-chats/`](ai-chats/) contains the full "Company Search Page" chat that built the project ([`company-search-page.md`](ai-chats/company-search-page.md)), with my email address redacted. Not included: the later cleanup chat that removed the demo label, cleaned up `ai-chats/` and redacted my email, and the other AI chat that helped draft some prompts.

- An early project document said a starter page existed. Checking the folder showed it did not.
- The typo script showed that a misspelt ending could put the wrong twin first. A small ranking bonus fixed it.

<!-- Shruti: add 2 or 3 sentences in your own words here. What did you question or change, and what did you learn? -->

## Credits

Title font: Soria, under the SIL Open Font License (see `fonts/`).
