/* Texas district social studies materials — Bexar County pilot.
   Model "District social studies materials" — see DATA.version. Every entry comes from a district's own
   public document (board papers or website). Where nothing public was found, the entry says so. */
window.TX_DATA = {
  version: "1.0",
  checked: "5 December 2026",
  pilotCounty: "Bexar",
  state: [
    { text: "Every Texas district teaches the same state standards, the Texas Essential Knowledge and Skills (TEKS). Districts choose their own materials.", src: { label: "TEA: House Bill 1605 FAQs", url: "https://tea.texas.gov/curriculum-and-instruction/instructional-materials/house-bill-1605/house-bill-1605-faqs" } },
    { text: "Each year a district's board approves a state form listing the social studies materials it uses in K–5, 6–8 and 9–12 (the Certification of Provision of Instructional Materials). This map is built from those forms where a copy is public.", src: { label: "TEA: Certification of Provision of Instructional Materials", url: "https://tea.texas.gov/academics/instructional-materials/procure-instructional-materials-in-emat/certification-of-provision-of-instructional-materials" } },
    { text: "The state-adopted social studies textbooks date from Proclamation 2015 (adopted November 2014); in 2023 the State Board renewed many of those contracts to 2027.", src: { label: "SBOE: Proclamation 2015 renewal (Jan–Feb 2023)", url: "https://tea.texas.gov/state-board-of-education/sboe-2023/sboe-2023-january/january-february-2023-committee-on-instruction-item-6" } },
    { text: "New social studies TEKS were adopted in 2026 (K–8 in June, high school in September) and phase in from the 2030–31 school year. State review of social studies materials is scheduled for 2029.", src: { label: "SBOE: Social Studies TEKS Review 2025", url: "https://sboe.texas.gov/state-board-of-education/teks/social-studies-teks-review-2025" } }
  ],
  // status: full = a board-approved certification form lists all three grade bands; partial = some bands only or an older form; none = nothing public found yet
  districts: {
    "015-916": {
      status: "full", year: "2025–26",
      k5:  { full: ["Savvas – myWorld"], supp: ["Newsamatic", "Nearpod"] },
      g68: { full: ["HMH – Grade 6 Contemporary World Cultures", "HMH – Grade 7 Texas History", "HMH – Grade 8 U.S. History (Early Colonial through Reconstruction)"], supp: ["Jarrett Publishing – Mastering the 8th Grade TEKS", "Nearpod", "Lowman"] },
      g912:{ full: ["McGraw Hill – World Geography, U.S. Government, Economics, Psychology and You, Understanding Sociology", "HMH – World History, The Americans", "Goodheart-Willcox – Foundations of Personal Financial Literacy", "Savvas – African American Odyssey"], supp: ["Jarrett Publishing – Mastering the TEKS in World Geography", "Nearpod"] },
      main: { k5: "Savvas myWorld", g68: "HMH", g912: "McGraw Hill and HMH" },
      note: "In the posted copy the 6–8 and 9–12 lists sit under the wrong questions; grade bands here follow the course names. The form does not separate core and supplemental titles, so the split above is by product type.",
      sources: [{ label: "Judson ISD board papers: Certification of Provision of Instructional Materials 2025–26 (ratified 17 April 2025), PDF", url: "https://meetings.boardbook.org/Documents/DownloadPDF/491974df-74e6-44f8-9feb-e75acb536447?org=1434" }]
    },
    "015-908": {
      status: "full", year: "2025–26",
      k5:  { full: ["Social Studies Weekly"], supp: [] },
      g68: { full: ["McGraw Hill"], supp: ["Exploros", "Lowman", "TCMPC"] },
      g912:{ full: ["McGraw Hill"], supp: ["Lowman", "Exploros", "TCMPC"] },
      main: { k5: "Studies Weekly", g68: "McGraw Hill", g912: "McGraw Hill" },
      sources: [{ label: "South San Antonio ISD board papers: Certification of Provision of Instructional Materials 2025–26 (board meeting 14 April 2025), PDF", url: "https://meetings.boardbook.org/Documents/DownloadPDF/f5921a70-7645-4edd-9c50-de6031f103bb?org=2343" }]
    },
    "015-905": {
      status: "partial", year: "2025–26",
      k5:  { full: ["Texas Studies Weekly (renewal)"], supp: [] },
      main: { k5: "Studies Weekly" },
      note: "Board approved renewing Texas Studies Weekly for grades K–5 (agenda item 5.J). No public copy of the full certification form was found for 6–12.",
      sources: [{ label: "Edgewood ISD board agenda, 22 April 2025, item 5.J", url: "https://meetings.boardbook.org/Public/Agenda/844?meeting=647374" }],
      board: "https://meetings.boardbook.org/Public/Organization/844"
    },
    "015-907": {
      status: "partial", year: "2023–24",
      g68: { full: ["McGraw Hill – World Cultures & Geography, Texas History, U.S. History to 1877"], supp: [] },
      g912:{ full: [], supp: ["McGraw Hill – World Geography, World History, U.S. History since 1877, Government, Economics, Psychology, Sociology"] },
      main: { g68: "McGraw Hill", g912: "McGraw Hill" },
      note: "Older form (2023–24). Its K–5 section could not be read reliably, so K–5 is left blank. The 9–12 core list is not readable; the McGraw Hill titles appear in the supplemental list.",
      sources: [{ label: "San Antonio ISD board papers: 2023–24 Instructional Materials and Technology Allotment TEKS Certification", url: "https://meetings.boardbook.org/Public/DownloadAgenda/1982?meeting=567802" }],
      board: "https://meetings.boardbook.org/Public/Organization/1982"
    },
    "015-910": { status: "none", board: "https://meetings.boardbook.org/Public/Organization/1897" },
    "015-915": { status: "none", board: "https://www.nisd.net/board/minutes" },
    "015-901": { status: "none" },
    "015-904": { status: "none" },
    "015-906": { status: "none" },
    "015-909": { status: "none" },
    "015-911": { status: "none" },
    "015-912": { status: "none" },
    "015-913": { status: "none" },
    "015-914": { status: "none" },
    "015-917": { status: "none" },
    "130-901": {
      status: "partial", year: "2026–27", outside: true,
      k5: { full: ["Social Studies Weekly"], supp: [] },
      main: { k5: "Studies Weekly" },
      note: "District website. Boerne ISD says it will review K–5 social studies materials in 2026–27 for use from 2027–28.",
      sources: [{ label: "Boerne ISD: Instructional Materials (district website)", url: "https://www.boerneisd.net/instructional-materials" }]
    }
  }
};
