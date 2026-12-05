# help-ib

**Open it: [arnav-reddy.github.io/help-ib](https://arnav-reddy.github.io/help-ib/)**. Nothing to download or install; it works on a phone or a laptop.

A free revision hub for IB Diploma Year 1. A welcome page asks for your subjects and levels once and remembers them; then you get a countdown to your next paper, a topic checklist, notes, formula booklets, past papers with markschemes and an error log for each subject.

**Subjects (13):**

| Group | Subjects |
|---|---|
| 1 Language A | English A: Language & Literature SL |
| 2 Language acquisition | German, French and Spanish ab initio |
| 3 Individuals and societies | Business Management SL/HL, Economics SL/HL |
| 3 or 4 | Environmental Systems and Societies SL/HL |
| 4 Sciences | Physics, Chemistry, Biology, Computer Science (SL/HL) |
| 5 Mathematics | Maths AA and Maths AI (SL/HL) |

## What each subject page has

| Tab | What it does |
|---|---|
| Checklist | Every topic in scope, with three states: not yet, shaky, solid. Topics show where marks are usually lost. Switch SL/HL and the HL-only topics hide or appear. |
| Notes | Searchable revision notes. Maths and science formulas are typeset with KaTeX. |
| Formulas | The official IB formula or data booklet where one exists, plus a typed sheet of the formulas that matter for DP1 (Maths AA and AI, Physics, Chemistry, Biology, ESS, BM, Economics, CS). |
| Past papers | Current-syllabus papers paired with markschemes, split by level, plus specimen papers, subject reports and community notes. |
| Error log | One line per mistake, with a reminder to redo it cold 24 hours later. |

Search is on the home page and behind <kbd>Ctrl</kbd>+<kbd>K</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> on a Mac). It looks through every checklist line, notes subsection and formula, and jumps to the exact spot. Put a subject name in the query to narrow it: `bm profit` goes straight to the profit and loss section. Common shorthand works too (`p&l`, `suvat`, `ped`, `balance sheet`).

## Your data

Nothing is uploaded. Your subjects, ticks, exam dates and error log are saved in your browser's local storage, so they stay on the device you use.

## Exam dates

The default dates follow the Grade 11 HYE timetable for December 2026 (BM, Maths AA, CS, Physics, English and the ab initio languages). Economics, Chemistry, Biology, ESS and Maths AI have no default date. Anyone can set their own dates on a subject page.

## Scope notes

- Scopes for Chemistry, Biology, ESS, Maths AI, French and Spanish are best guesses for a DP1 half-year (marked on each page). Check them against your teacher's list.
- Business Management content is SL; HL-only extensions are not covered yet.
- Computer Science uses Python.

## Sources

- Past papers, markschemes, specimen papers, subject reports and booklet links: the [IB resources index](https://github.com/StrangeSid/ib-resource-scraping). Files are hosted by third-party archives and links can break.
- The "where marks are lost" tips are rewritten in our own words from RevisionDojo cheatsheets; no cheatsheet content or PDFs are included.
- Syllabus checks: the official IB subject guides.

Not affiliated with the International Baccalaureate.

## Hosting

Every push to `main` deploys the site to GitHub Pages through `.github/workflows/pages.yml`. It is plain HTML, CSS and JavaScript with no build step, so to preview locally run `python3 -m http.server` in the folder and open the address it prints.
