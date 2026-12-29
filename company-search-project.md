# Company Search: Project Document

**Deadline:** Friday, 1 January 2027, 11:59 pm IST
**Status:** Plan approved. Milestone 0 skeleton built locally. Not yet deployed. No search features built yet.

## 1. The assignment

Build a search page over 600 made-up companies that finds the right one even when the name is typed loosely. Users are CAs, lawyers and business owners.

### Required features
- Search by name, old name or company number, tolerating spelling mistakes
- Show enough detail to tell similar companies apart
- Filter by state and status
- Say clearly when nothing matches and what to try next
- Work well on phone and laptop, with empty, wrong or very long input
- Free public hosting, no sign-in

### To submit
- Live link
- Public GitHub repository
- All AI chats, unedited: share links and `.md` exports in `ai-chats/`
- Video, about 5 minutes (10 at most), camera on, not read from a script

### Scoring
| Area | Points |
|---|---|
| AI steering | 35 |
| System architecture | 20 |
| Functionality | 20 |
| Presentation | 15 |
| Design | 10 |

Shortlisted candidates change their page live in a 30-minute call.

## 2. The data

Columns: `company_number, name, old_name, state, incorporated, status, paid_up_capital_inr`

- Identical names exist (two "Kaveriya Trading Private Limited" in Maharashtra)
- Near-twins: "Chandika Textiles Private Limited" and "Chandika Textiles India Private Limited"
- One company's old name can be another's current name ("Udayan Healthcare Limited")
- Spelling varies: "Pvt Ltd" / "Private Limited", "India" / "(India)"
- Common words ("Trading", "Private", "Limited") can make unrelated names look alike

## 3. Assumptions
- "Company number" is the 21-character number in the data
- One state and one status filter at a time
- No separate detail page
- No FileSure logo; the page is labelled as a demo with made-up data

## 4. Technology

| Choice | Reason |
|---|---|
| HTML, CSS, JavaScript modules | No build step, easy to explain and change |
| Own search module | Ranking can be explained and tuned (alternative: Fuse.js) |
| Node test runner | No dependencies |
| GitHub Pages | Free static hosting |

No backend: 600 rows fit in the browser. At real MCA scale, search would move to a server with an index.

## 5. Architecture

```
index.html
styles.css
src/
  data.js        load and validate the CSV
  normalize.js   clean up names and queries
  search.js      match and rank (no page code)
  ui.js          draw results and states
  main.js        connect events, filters, URL
data/companies.csv
tests/search.test.js
ai-chats/
README.md
```

Flow: CSV → parse → normalise once → user types → normalise query → match → filter → rank → show cards.

## 6. Search design
1. **Normalise:** lowercase, remove punctuation, `pvt` → `private`, `ltd` → `limited`.
2. **Weigh words:** distinctive words most, legal suffixes least, "India" enough to separate twins.
3. **Typos:** none up to 3 letters, one for 4–7, two for 8 or more. Handle split words ("blue peak").
4. **Rank:** exact number, exact current name, exact old name, all words or prefixes, typo matches.
5. **Numbers:** allow partial numbers, and one typo in a near-complete one.
6. **Explain:** show "Matched old name" or "Close spelling".

## 7. Screen behaviour

| Situation | Behaviour |
|---|---|
| Empty box, no filter | Show example searches |
| Filter only | List matching companies |
| No match | Offer close names, suggest removing filters or checking the number |
| Very long input | Limit length, wrap text |
| Data fails to load | Error message with retry |

Each result shows name, old name, number, state, incorporation date, status (text and colour) and paid-up capital. Insert text with `textContent`, never `innerHTML` with user input.

## 8. Milestones (about 3 hours)

| Step | Work | Done when |
|---|---|---|
| 0 (15 min) | Repository, skeleton, deploy | Link opens on a phone |
| 1 (20 min) | Parse, validate, normalise | 600 rows loaded |
| 2 (60 min) | Search, ranking, tests | Tests pass |
| 3 (45 min) | Cards, filters, shareable URL | Reload keeps the search |
| 4 (25 min) | Empty and error states, mobile, keyboard | No sideways scroll at 360 px |
| 5 (15 min) | README, final deploy | Works from a fresh clone |

The guide's "Step 1" is milestone 0 here.

## 9. Test cases

| Search | Expected |
|---|---|
| `Kaveriya Tradng pvt ltd` | The Kaveriya Trading companies |
| `Harbourly Trading` | `U23118KA1990PLC114796` (current name) above `U98736TG2000PTC157129` (old name) |
| `blue peak` | Bluepeak companies |
| `U23118KA1990PLC114796` | Exactly that company first |
| `zzzzqqq` | No-match help |
| 200-character input | Layout stays intact |

## 10. Submission checklist
- [ ] Live link opens in a private window and on a phone
- [ ] All code pushed to a public repository
- [ ] Every AI chat exported, opened and checked, with share links
- [ ] Video recorded with camera on, showing a real AI mistake and the fix
- [ ] Sent from the "Send your work" tab before the deadline

## 11. Design direction

Style: an editorial, vintage-stationery look (stripes, fine borders, serif headings). Colours: the lemon palette.

### Colours
| Name | Hex | Use |
|---|---|---|
| Espresso Earth | `#3B1E03` | All body text, buttons, dark bands |
| Olive Grove | `#7C8149` | Header stripes, large decorative headings |
| Golden Honey | `#BF8414` | Borders, dividers, ornaments (not text) |
| Lemon Cream | `#F3DC99` | Header stripes, highlighted match |
| Warm Linen | `#E1D5BF` | Filter area, card borders |
| Light cream (added) | `#FBF7EC` | Page and card background |

### Type
- Headings and company names: Cormorant Garamond
- One script accent in the header only: Pinyon Script
- Details, numbers and form controls: system sans-serif

### Layout
1. Header with vertical olive and lemon stripes around a cream panel holding the title.
2. A thin repeating band ("Name ✦ Old name ✦ Company number") under the header. It does not move.
3. Search box and filters in a centred panel with a double border.
4. Results as cream cards with a thin double border, one column.
5. A striped footer strip.

### Rules
- Stripes and script stay out of the search box and results.
- On phones, the stripes get narrower and the header shorter, so the search box shows without scrolling.
- Status is always written in words, not shown by colour alone.
- No copied logo, photos, services or testimonials from the reference.
