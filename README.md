# help-ib

A free revision hub for IB Diploma Year 1. Pick your subjects and levels, and it builds your exam line: a countdown, a topic checklist, notes, formula booklets, past papers with markschemes, and an error log for each subject.

**Subjects:** Business Management, Economics, Maths AA, Physics, Chemistry, Computer Science, English A: Language & Literature, German ab initio, Spanish ab initio.

## What each subject page has

| Tab | What it does |
|---|---|
| Checklist | Every topic in scope, with three states: not yet, shaky, solid. Topics show where marks are usually lost. Switch SL/HL and the HL-only topics hide or appear. |
| Notes | Searchable revision notes. Maths and science formulas are typeset with KaTeX. |
| Formulas | The official IB formula or data booklet, plus a typed sheet of the formulas that matter for DP1 (Maths, Physics, Chemistry, BM, Economics, CS). |
| Past papers | Current-syllabus papers paired with markschemes, split by level, plus specimen papers, subject reports and community notes. |
| Error log | One line per mistake, with a reminder to redo it cold 24 hours later. |

Search is on the home page and behind <kbd>Ctrl</kbd>+<kbd>K</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> on a Mac). It looks through every checklist line, notes subsection and formula, and jumps to the exact spot. Put a subject name in the query to narrow it: `bm profit` goes straight to the profit and loss section. Common shorthand works too (`p&l`, `suvat`, `ped`, `balance sheet`).

## Your data

Nothing is uploaded. Your subjects, ticks, exam dates and error log are saved in your browser's local storage, so they stay on the device you use.

## Exam dates

The default dates follow the Indus International School Grade 11 HYE 2026–27 timetable. German and Spanish times are assumed to share the Grade 11 language block, and Physics and Chemistry have no default date. Anyone can set their own dates on a subject page.

## Scope notes

- Chemistry and Spanish ab initio scopes are best guesses (Chemistry: Structure 1, Structure 2, Reactivity 1; Spanish: the same five topics as German ab initio). Check them against your teacher's list.
- Business Management content is SL; HL-only extensions are not covered yet.
- Computer Science uses Python.

## Sources

- Past papers, markschemes, specimen papers, subject reports and booklet links: the [IB resources index](https://github.com/StrangeSid/ib-resource-scraping). Files are hosted by third-party archives and links can break.
- The "where marks are lost" tips are rewritten from RevisionDojo cheatsheets; no cheatsheet content or PDFs are included.
- Syllabus checks: the official IB subject guides.

Not affiliated with the International Baccalaureate.

## Run it

It is a static site with no build step needed to view it. Open `index.html`, or serve the folder:

```sh
python3 -m http.server
```

To publish with GitHub Pages: repository **Settings → Pages → Deploy from a branch → `main` / root**.
