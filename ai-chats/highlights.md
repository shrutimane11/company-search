# Project highlights

*A short AI-written summary of one planning and review chat. It is not a transcript. The full chats are in `ai-chats/`.*

## Plan before code
I asked for requirements and a plan first. The data showed traps: identical names, and one company’s old name being another’s current name.

## Choices
Plain HTML, CSS and JavaScript, with search in the browser and our own small matcher instead of Fuse.js, so the ranking can be explained.

## Checks before building search
The review found gaps in the milestone 2 plan: endings glued to names, half-typed endings, company numbers with one extra character, and a wrong expected row count in a test. I sent these as fixes, each with a test.

## Improving ranking
The typo audit showed top-1 misses (578 of 600) when an ending such as “Limited” was misspelt. After a small ranking bonus, it reached 600 of 600. These are computer-made typos, not real users’ searches.

## Testing the page
I tried layout changes, went back to the earlier design where I preferred it, and reported a blank space near the footer.

## Final checks
59 tests passed. A README check found that the live link was not yet working and that the ranking description was too simple.
