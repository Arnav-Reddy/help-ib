/* help-ib: subjects, default timetable and booklets. Times are IST.
   The default dates are the Indus International School (Bangalore) Grade 11 HYE 2026–27 timetable.
   Anyone can change their own dates on a subject page; changes stay in their browser. */
const LANGS = [
  { l: "Listening", s: "2026-12-11T08:15", e: "2026-12-11T09:00", d: "45 min" },
  { l: "Reading", s: "2026-12-11T10:00", e: "2026-12-11T11:00", d: "1 h" },
  { l: "Writing", s: "2026-12-11T11:45", e: "2026-12-11T12:45", d: "1 h" } ];
window.HYE = {
  timetable: "Grade 11 HYE, December 2026",
  start: "2026-12-03",
  end: "2026-12-11",
  subjects: [
    { id: "bm", name: "Business Management", short: "BM", levels: ["SL", "HL"], group: "Group 3 · Individuals and societies",
      note: { HL: "Content here is SL; HL-only extensions (efficiency and gearing ratios, depreciation, investment appraisal) are not covered yet." },
      fmt: "Paper 1 + Paper 2 in one sitting. Units 1, 3 and 5.5.",
      sessions: [ { l: "Paper 1 + 2", s: "2026-12-04T08:30", e: "2026-12-04T10:15", d: "1 h 45", lvl: "SL" }, { l: "Paper 1 + 2", s: "2026-12-04T08:30", e: "2026-12-04T10:30", d: "2 h", lvl: "HL" } ],
      booklets: [ { l: "BM formulae booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Business Management/Formulae Booklet - English.pdf" } ] },
    { id: "econ", name: "Economics", short: "Econ", levels: ["SL", "HL"], group: "Group 3 · Individuals and societies",
      fmt: "Paper 2 (25 marks structured + 15-mark essay) and, at HL, Paper 3 (30 marks). Units 1 and 2.1–2.5.",
      sessions: [],
      booklets: [] },
    { id: "math", name: "Maths AA", short: "Maths", ab: "AA", levels: ["SL", "HL"], group: "Group 5 · Mathematics",
      fmt: "Units 1–3, SL + AHL (no inverse trig functions). P1 no GDC, P2 and P3 with GDC. Answers exact or to 3 s.f.",
      sessions: [
        { l: "Paper 1", s: "2026-12-07T08:30", e: "2026-12-07T10:00", d: "1 h 30 · no GDC" },
        { l: "Paper 2", s: "2026-12-07T10:45", e: "2026-12-07T12:15", d: "1 h 30 · GDC" },
        { l: "Paper 3", s: "2026-12-08T11:45", e: "2026-12-08T12:30", d: "45 min · HL only", lvl: "HL" } ],
      booklets: [
        { l: "AA SL formula booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Mathematics Analysis and Approaches/AASL Formula Booklet 2023 - English (V1.0).pdf", lvl: "SL" },
        { l: "AA HL formula booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Mathematics Analysis and Approaches/AAHL Formula Booklet 2023 - English (V1.0).pdf", lvl: "HL" } ] },
    { id: "phys", name: "Physics", short: "Physics", levels: ["SL", "HL"], group: "Group 4 · Sciences",
      fmt: "A.1–A.4, D.1, D.2 and the Paper 1B practical topics. Uncertainty propagation is the main Paper 1B focus.",
      sessions: [ { l: "Paper 1 + 2", s: "2026-12-09T08:30", e: "2026-12-09T10:20", d: "1 h 50", lvl: "SL" }, { l: "Paper 1 + 2", s: "2026-12-09T08:30", e: "2026-12-09T11:00", d: "2 h 30", lvl: "HL" } ],
      booklets: [ { l: "Physics data booklet (2025)", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Physics/Data Booklet 2025 - English (V1.2).pdf" } ] },
    { id: "chem", name: "Chemistry", short: "Chem", levels: ["SL", "HL"], group: "Group 4 · Sciences", tbc: true, guess: true,
      fmt: "Scope not confirmed by the school: Structure 1, Structure 2 and Reactivity 1, the usual DP1 half-year.",
      sessions: [],
      booklets: [ { l: "Chemistry data booklet (2025)", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Chemistry/Data Booklet 2025 - English (V1.1).pdf" } ] },
    { id: "cs", name: "Computer Science", short: "CS", levels: ["SL", "HL"], group: "Group 4 · Sciences",
      fmt: "A1 Computer fundamentals, B1 Computational thinking, B2 Programming (Python).",
      sessions: [ { l: "Paper 1 + 2", s: "2026-12-08T08:30", e: "2026-12-08T09:45", d: "1 h 15 · timetable lists SL; check HL" } ],
      booklets: [] },
    { id: "eng", name: "English A: Lang & Lit", short: "English", levels: ["SL"], group: "Group 1 · Language A",
      fmt: "Paper 1: guided analysis of one unseen non-literary text, chosen from two. 20 marks (criteria A–D, 5 each).",
      sessions: [ { l: "Paper 1", s: "2026-12-10T11:15", e: "2026-12-10T12:30", d: "1 h 15" } ],
      booklets: [] },
    { id: "de", name: "German ab initio", short: "German", levels: ["SL"], group: "Group 2 · Language acquisition",
      fmt: "Paper 1 Writing (30), Paper 2 Reading (40) and Listening (25). Topics: personal attributes, relationships, eating and drinking, physical well-being, neighbourhood.",
      sessions: [
        { l: "Listening", s: "2026-12-11T08:15", e: "2026-12-11T09:00", d: "45 min" },
        { l: "Reading", s: "2026-12-11T10:00", e: "2026-12-11T11:00", d: "1 h" },
        { l: "Writing", s: "2026-12-11T11:45", e: "2026-12-11T12:45", d: "1 h" } ],
      booklets: [] },
    { id: "es", name: "Spanish ab initio", short: "Spanish", levels: ["SL"], group: "Group 2 · Language acquisition", guess: true,
      fmt: "Paper 1 Writing (30), Paper 2 Reading (40) and Listening (25). Topics assumed to match German ab initio at the same school.",
      sessions: [
        { l: "Listening", s: "2026-12-11T08:15", e: "2026-12-11T09:00", d: "45 min" },
        { l: "Reading", s: "2026-12-11T10:00", e: "2026-12-11T11:00", d: "1 h" },
        { l: "Writing", s: "2026-12-11T11:45", e: "2026-12-11T12:45", d: "1 h" } ],
      booklets: [] },
    { id: "mathai", name: "Maths AI", short: "Maths AI", ab: "AI", levels: ["SL", "HL"], group: "Group 5 · Mathematics", guess: true,
      fmt: "Scope not confirmed by the school: Topic 1 Number and algebra and Topic 2 Functions, SL + AHL. GDC allowed in every paper.",
      sessions: [],
      booklets: [
        { l: "AI SL formula booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Mathematics Applications and Interpretation/AISL Formula Booklet 2023 - English (V1.0).pdf", lvl: "SL" },
        { l: "AI HL formula booklet", u: "https://repo.pirateib.sh/IB DOCUMENTS/Data and Formula Booklets/Mathematics Applications and Interpretation/AIHL Formula Booklet 2023 - English (V1.0).pdf", lvl: "HL" } ] },
    { id: "bio", name: "Biology", short: "Bio", levels: ["SL", "HL"], group: "Group 4 · Sciences", guess: true,
      fmt: "Scope not confirmed by the school: water, nucleic acids, cell structure, biomolecules, membranes, organelles, cell specialisation and enzymes.",
      sessions: [], booklets: [] },
    { id: "ess", name: "Environmental Systems and Societies", short: "ESS", levels: ["SL", "HL"], group: "Group 3 or 4 · ESS", guess: true,
      fmt: "Scope not confirmed by the school: Topic 1 Foundation, Topic 2 Ecology, plus the HL lenses (law, economics, ethics).",
      sessions: [], booklets: [] },
    { id: "fr", name: "French ab initio", short: "French", levels: ["SL"], group: "Group 2 · Language acquisition", guess: true,
      fmt: "Paper 1 Writing (30), Paper 2 Reading (40) and Listening (25). Topics assumed to match the other ab initio languages at the same school.",
      sessions: LANGS, booklets: [] }
  ]
};
