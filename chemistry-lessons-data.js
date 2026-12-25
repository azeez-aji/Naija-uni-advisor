// Chemistry lessons manifest.
//
// Each lesson file saves its own progress under a localStorage key like
// "jamb-chem-w1d1". The storageKey below must match that key exactly so the
// landing page can show "Completed" / "In progress" / "Not started".
//
// To add a new week:
//   1. Upload chemistry-weekN-dayM.html (same folder as this file)
//   2. Add an entry to the array below
//   3. Commit. The landing page picks it up on the next load.
//
// File paths are relative to the repo root (same folder as index.html).

window.CHEM_LESSONS = [
  {
    week: 1, day: 1,
    file: "chemistry-week1-day1.html",
    title: "Matter and Separation Techniques",
    minutes: 80,
    storageKey: "jamb-chem-w1d1"
  },
  {
    week: 1, day: 2,
    file: "chemistry-week1-day2.html",
    title: "Purification, Criteria of Purity and Kinetic Theory",
    minutes: 80,
    storageKey: "jamb-chem-w1d2"
  },
  {
    week: 2, day: 1,
    file: "chemistry-week2-day1.html",
    title: "Gas Laws I: Boyle, Charles, Pressure Law and the Combined Gas Law",
    minutes: 80,
    storageKey: "jamb-chem-w2d1"
  },
  {
    week: 2, day: 2,
    file: "chemistry-week2-day2.html",
    title: "Gas Laws II: Avogadro, Graham, Dalton and the Ideal Gas Equation",
    minutes: 80,
    storageKey: "jamb-chem-w2d2"
  }

  // ---- Add new lessons below. Example: ----
  // {
  //   week: 3, day: 1,
  //   file: "chemistry-week3-day1.html",
  //   title: "Stoichiometry I: Mole Concept and Avogadro's Number",
  //   minutes: 80,
  //   storageKey: "jamb-chem-w3d1"
  // },
  // {
  //   week: 3, day: 2,
  //   file: "chemistry-week3-day2.html",
  //   title: "Stoichiometry II: Empirical Formula and Percentage Composition",
  //   minutes: 80,
  //   storageKey: "jamb-chem-w3d2"
  // },
];
