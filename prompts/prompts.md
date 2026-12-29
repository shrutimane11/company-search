Prompts I gave my coding tool. Some were drafted with help from another AI chat. These are not the full conversations, which are in ai-chats/.

## 1

Project: a company search page, my take-home assignment for FileSure.

Goal: CAs, lawyers and business owners should find the right company
among 600 made-up records, even with a misspelt name, an old name or a
company number, and tell near-identical companies apart.

Context: company-search-project.md in this folder has the requirements,
design and milestones. The CSV is the data. Read both fully first.

Success means:
- The section 9 test cases pass, after you check them against the data.
- Search handles typos, word order and missing spaces.
- A script adds typos to all 600 names and reports how often the right
  company is in the top 3. Show me the misses, not only the score.
- The page is clear on first use and works at 360px width.

Constraints:
- Plain HTML, CSS and JavaScript. Ask before adding any library.
- Keep search logic separate from page code.
- Don't change the data values.
- Follow the design in section 11, but never at the cost of readability.

How we work:
- One milestone at a time, in the order in section 8.
- Before each, state the files you'll change, your approach and one
  alternative you rejected. Wait for my approval.
- After each, show what you ran and the result, say what you couldn't
  verify, tell me how to test it myself, and suggest a commit message.
- I must be able to explain and change this code in a live interview,
  so prefer simple code and explain it in plain language.
- If the document, data or folder disagree, tell me. Don't guess.

Start with your understanding of the task, the problems or risks you
see, and a plan for milestone 0. Don't write code yet.

## 2

Go on milestone 0, with these changes:

1. Yes, move the CSV to data/companies.csv without changing it.
2. Google Fonts is fine with local fallbacks, but add it with the
   design work, not now.
3. Keep milestone 0 small: a title, a demo-data label, the viewport
   tag, basic colour variables, src/main.js and the README. No stripes,
   band or search controls yet, because controls that do nothing look
   broken.
4. The repo will be public and called company-search. I'll create it
   and push myself, so give me the exact commands, explain each one
   and don't run the push.

Also remove the "skeleton written and tested" claim from the status
line in the project document, and change nothing else in it.

## 3

http://localhost:8000 not able to open it

## 4

1. Create a folder called prompts with an empty file prompts.md. I'll
   fill it in later. Keep the ai-chats folder; if it doesn't exist,
   create it with a .gitkeep file.

2. Then plan milestone 1: load, check and normalise the company data.
   State the files you'll change, your approach, one alternative you
   rejected, how you'll handle a bad or missing row, and how I can see
   for myself that all 600 rows loaded.

Don't write any milestone 1 code until I approve the plan.

## 5

Go on milestone 1, with these additions:

1. parseCsv must handle quoted fields containing commas, Windows line
   endings, a byte-order mark and a blank last line. Keep it small and
   explain it to me.
2. Test with small broken samples too: a missing name, wrong field
   count, impossible date, duplicate number and wrong header. A wrong
   header should show one clear error, not skip every row.
3. Test that pvt and ltd change only as whole words.
4. Showing the loaded count on the page is fine for now.
5. Leave the project document alone.

When done, show me the test output and tell me one way to break the
data myself and see the error. Then stop.

## 7

git add -A
git commit -m "Milestone 1: load and check company data"
git push

## 8

1. Amend the last commit so its message is exactly "Milestones 0 and 1:
   skeleton, load and check company data". Show me git log -1.

2. Add this remote and push main:
   https://github.com/[removed]/company-search.git
   I approve this push. Don't force-push. If it fails, explain why and
   stop. Ask me before any later push.

3. Then plan milestone 2: search and ranking. State the files, approach
   and one rejected alternative. Explain with examples:
   - ranking of current name, old name, number and typo matches
   - word order, missing or extra spaces, partial and mistyped numbers
   - how common words like "Private Limited" or "Trading" won't match
     unrelated companies
   - how ties between identical names are ordered
   Include the section 9 tests and a typo script over all 600 names
   with a fixed random seed, reporting top-1 and top-3 rates and the
   misses. Count identical names fairly.

Don't write milestone 2 code until I approve the plan.

## 9

Revise the milestone 2 plan before coding:

1. Count two swapped neighbouring letters as one edit.
2. Handle joined words like "bluepeaktrading", not only "blue peak".
3. Your table and Harbourly example give different scores. Fix that.
4. Recognise company numbers typed with spaces.
5. Ignore endings for matching, but rank an exact Private Limited or
   Limited ending higher. Handle misspelt endings like "Privte Limted".
6. In the typo audit, search the full name with one typo, and report
   missing-space and swapped-letter results separately.

Add a test for each. Show me the revised parts and wait for approval.

## 10

Go on milestone 2, with these fixes. Add a test for each.

1. Remove endings even when glued on, so
   "bluepeaktradingprivatelimited" works.
2. A partly typed ending must not empty the results: "Harbourly
   Trading Lim" and "Kaveriya Trading Private" should still match.
3. A full company number with one extra character (22 characters)
   must still be treated as a number and show the close match.
4. Correct the Kaveriya test: five "Kaveriya Trading Private
   Limited" rows plus one "Kaveriya Trading India Private Limited".
   Check the expected rows against the CSV.

When done, run all tests and the typo audit, and show me the output,
including the misses. If a test fails, don't change its expected
result just to pass it; explain why first. Then stop.

## 11

1. Commit milestone 2 with exactly this message: "Milestone 2: search
   ranking, tests and typo audit". If it is already committed but not
   pushed, amend only the message. Show me
   git log -1 --format=%B, then push. I approve this one push. Don't
   force-push. If anything fails, stop and tell me.

2. Add a +10 bonus when a misspelt ending points to the same ending as
   the company's (Limited or Private Limited). An exactly typed ending
   keeps +20. Add a test, rerun all tests and the typo audit, and show
   the numbers before and after. Don't change an expected result just
   to make a test pass.

3. Show the top 5 results with scores for: Devgiri Agro,
   vasundhara packging, Everline Foods, Udayan Healthcare Liited,
   Sahyadri helthcare.

4. Plan milestone 3, the search page: files to change, approach, one
   rejected alternative, how results show the difference between
   similar companies, how state and status filters work, what appears
   for empty and no-match searches, and how it fits a 360px phone.
   Follow section 11 of the project document, readability first.

Don't commit the change from step 2 or write milestone 3 code until I
approve. Then stop.

## 12

The empty GitHub repo now exists. Commit the ranking fix with exactly
this message: "Rank matching endings higher when
misspelt". Show git log -2 --format=%B, then push main. I approve this
push. Don't force-push. If it fails, stop and tell me.

Then build milestone 3 as planned, with these changes:
1. If filters hide matches, say how many there are without filters
   and offer to clear the filters.
2. Add "Show more" instead of stopping at 100 results.
3. Limit the search input to 150 characters.
4. "Close names" must still work when the first word is misspelt.
5. Among equal scores, show Active companies first, then order by
   company number.

Add tests for the search and filter changes. Run all tests and the
typo audit. Tell me what you couldn't check in a browser and how I can
check it. Don't commit or push milestone 3 until I've tried the page.

## 14

Don't push anything or enable GitHub Pages until I say "publish".
This cancels my earlier push approval.

1. In this repository only, set git config user.email to
   [removed].
2. Rewrite the unpushed commits so both author and committer use it,
   keeping their messages and author dates. Keep my uncommitted
   milestone 3 work safe (use --autostash).
3. Show me git log --format="%h | %ae | %ce | %s" and git status.
   Every commit should show only the noreply address.
4. Keep the local server running at http://localhost:8000 and give me
   a short checklist to test the page on laptop and at 360px.

Don't commit milestone 3 until I've tested the page and approved it.
If anything fails, stop and explain.

## 15

Add the Soria font and get the page ready for my testing. Don't
commit, push or enable Pages until I say so.

1. Use Soria for the whole main title, "Company search", including
   the word now in the script font. The files are in the fonts folder.
2. Load it locally with @font-face, using WOFF2 or WOFF if present,
   otherwise TTF or OTF, with font-display: swap and a serif fallback.
3. Use normal weight only. Keep results and controls in their current
   fonts.
4. Keep the licence file in the fonts folder and credit Soria in the
   README. If there is no licence file, tell me.
5. Remove the Pinyon Script link if nothing else uses it.
6. Make sure the title fits at 360px.

Then run all tests, keep the server running at
http://localhost:8000, and show me which files changed. Tell me what
you couldn't check visually.

## 16

S of search should be capital

## 17

There is a large blank cream area below the striped footer on my
laptop. Find the cause in the HTML and CSS and tell me before fixing
it.

When there is little content, the footer should sit at the bottom of
the window. When there are many results, it should come after the
last one, without covering anything. There should be no blank space
below the footer, on laptop or at 360px.

Don't commit or push.

## 21

Make the striped footer about 14px taller on laptop screens. Keep it
unchanged on phones and short screens. Change nothing else.

It should stay at the bottom of the window, without covering any
results, and the first screen should not need scrolling. Don't commit
or push.

## 22

Make the striped footer another 10px taller on laptop screens only.
Change nothing else. Keep it at the bottom without covering results,
and don't commit or push.

## 23

On laptop screens only, move the search panel down by about 30px,
keeping the examples and results below it. Use the same gap before and
after searching, so nothing jumps while typing.

Keep the header, band and footer as they are, and keep phones and
short screens unchanged. The first screen should still fit without
scrolling. Don't commit or push.

## 24

I tested the page and approve milestone 3. Run all tests, then commit
with exactly this message: "Milestone 3: search page with filters and
no-match help". Show me git log -1 --format="%ae%n%B"
and git status. Don't push or enable Pages until I say "publish".

## 25

publish

Push main to origin without force-pushing. Don't add new commits.
Show me the result, and stop if anything fails.

## 26

Finish the project. Don't commit or push until I approve.

1. If the company list fails to load, show a clear message with a
   "Try again" button. Add a test where possible.
2. Check keyboard use, focus outlines and the 360px layout, including
   very long input. Fix real problems only, with no redesign.
3. Review the project strictly, as the interviewer would: every
   requirement, bugs, edge cases, security, simplicity and README
   accuracy. List the problems by importance before fixing them. Ask
   me before any large change.
4. Run all tests and the typo audit and show the output.
5. Tell me which files changed, what you couldn't verify and how I
   can check it.

## 27

I replaced README.md and tested the page. Keep my README text as it
is, but tell me if any claim, command or image link is wrong. Include
all the screenshot images and the milestone 4 changes. Run all tests,
commit as "Final checks, load error state and README", and push without forcing. Show git log -1
--format="%ae%n%B" and git status.

