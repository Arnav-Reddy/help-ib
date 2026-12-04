/* help-ib: subjects, default timetable and booklets. Times are IST.
   The default dates are the Indus International School (Bangalore) Grade 11 HYE 2026–27 timetable.
   Anyone can change their own dates on a subject page; changes stay in their browser. */
window.HYE = {
  timetable: "Indus Grade 11 HYE 2026–27",
  start: "2026-12-03",
  end: "2026-12-16",
  subjects: [
    { id: "bm", name: "Business Management", short: "BM", levels: ["SL", "HL"], group: "Individuals and societies",
      note: { HL: "Content here is SL; HL-only extensions (efficiency and gearing ratios, depreciation, investment appraisal) are not covered yet." },
      fmt: "Paper 2-style paper, 40 marks. Section A: two structured questions (20). Section B: one question (20). Units 1, 3 and 5.5.",
      sessions: [ { l: "Paper 2", s: "2026-12-04T08:30", e: "2026-12-04T10:15", d: "1 h 45 · 40 marks" } ],
      booklets: [ { l: "BM formulae booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Business Management/Formulae Booklet - English.pdf" } ] },
    { id: "econ", name: "Economics", short: "Econ", levels: ["SL", "HL"], group: "Individuals and societies",
      fmt: "Paper 2 (25 marks structured + 15-mark essay) and, at HL, Paper 3 (30 marks). Units 1 and 2.1–2.5.",
      sessions: [ { l: "Paper 2 + 3", s: "2026-12-11T08:30", e: "2026-12-11T10:25", d: "1 h 55 · P2 40 + P3 30 (HL)" } ],
      booklets: [] },
    { id: "math", name: "Maths AA", short: "Maths", levels: ["SL", "HL"], group: "Mathematics",
      fmt: "Units 1–3, SL + AHL (no inverse trig functions). P1 no GDC, P2 and P3 with GDC. Answers exact or to 3 s.f.",
      sessions: [
        { l: "Paper 1", s: "2026-12-07T08:30", e: "2026-12-07T10:00", d: "90 min · 80 marks · no GDC" },
        { l: "Paper 2", s: "2026-12-07T10:45", e: "2026-12-07T12:15", d: "90 min · 80 marks · GDC" },
        { l: "Paper 3", s: "2026-12-14T11:45", e: "2026-12-14T12:30", d: "45 min · 30 marks · HL only", lvl: "HL" } ],
      booklets: [
        { l: "AA SL formula booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Mathematics Analysis and Approaches/AASL Formula Booklet 2023 - English (V1.0).pdf", lvl: "SL" },
        { l: "AA HL formula booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Mathematics Analysis and Approaches/AAHL Formula Booklet 2023 - English (V1.0).pdf", lvl: "HL" } ] },
    { id: "phys", name: "Physics", short: "Physics", levels: ["SL", "HL"], group: "Sciences", tbc: true,
      fmt: "A.1–A.4, D.1, D.2 and the Paper 1B practical topics. Uncertainty propagation is the main Paper 1B focus.",
      sessions: [],
      booklets: [ { l: "Physics data booklet (2025)", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Physics/Data Booklet 2025 - English (V1.2).pdf" } ] },
    { id: "chem", name: "Chemistry", short: "Chem", levels: ["SL", "HL"], group: "Sciences", tbc: true, guess: true,
      fmt: "Scope not confirmed by the school: Structure 1, Structure 2 and Reactivity 1, the usual DP1 half-year.",
      sessions: [],
      booklets: [ { l: "Chemistry data booklet (2025)", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Chemistry/Data Booklet 2025 - English (V1.1).pdf" } ] },
    { id: "cs", name: "Computer Science", short: "CS", levels: ["SL", "HL"], group: "Sciences",
      fmt: "One paper. HL 2 h, 80 marks; SL 1 h 15, 50 marks. A1 Computer fundamentals, B1 Computational thinking, B2 Programming (Python).",
      sessions: [ { l: "Paper", s: "2026-12-16T12:15", e: "2026-12-16T14:15", d: "HL 2 h · 80 marks" } ],
      booklets: [] },
    { id: "eng", name: "English A: Lang & Lit", short: "English", levels: ["SL", "HL"], group: "Language A",
      fmt: "Paper 1: guided analysis of one unseen non-literary text, chosen from two. 20 marks (criteria A–D, 5 each). HL Paper 1 analyses both texts.",
      sessions: [ { l: "Paper 1", s: "2026-12-14T08:30", e: "2026-12-14T09:45", d: "1 h 15 · 20 marks" } ],
      booklets: [] },
    { id: "de", name: "German ab initio", short: "German", levels: ["SL"], group: "Language acquisition", assumed: true,
      fmt: "Paper 1 Writing (30), Paper 2 Reading (40) and Listening (25). Topics: personal attributes, relationships, eating and drinking, physical well-being, neighbourhood.",
      sessions: [
        { l: "Listening", s: "2026-12-15T08:15", e: "2026-12-15T09:00", d: "45 min · 25 marks" },
        { l: "Reading", s: "2026-12-15T10:00", e: "2026-12-15T11:00", d: "1 h · 40 marks" },
        { l: "Writing", s: "2026-12-15T11:45", e: "2026-12-15T13:00", d: "30 marks · two tasks of 70–150 words" } ],
      booklets: [] },
    { id: "es", name: "Spanish ab initio", short: "Spanish", levels: ["SL"], group: "Language acquisition", assumed: true, guess: true,
      fmt: "Paper 1 Writing (30), Paper 2 Reading (40) and Listening (25). Topics assumed to match German ab initio at the same school.",
      sessions: [
        { l: "Listening", s: "2026-12-15T08:15", e: "2026-12-15T09:00", d: "45 min · 25 marks" },
        { l: "Reading", s: "2026-12-15T10:00", e: "2026-12-15T11:00", d: "1 h · 40 marks" },
        { l: "Writing", s: "2026-12-15T11:45", e: "2026-12-15T13:00", d: "30 marks · two tasks of 70–150 words" } ],
      booklets: [] }
  ]
};
