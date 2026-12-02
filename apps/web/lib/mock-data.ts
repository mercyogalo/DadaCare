export const painSeries30 = [
  { day: "03 Nov", pain: 3 },
  { day: "12 Nov", pain: 5 },
  { day: "21 Nov", pain: 9 },
  { day: "28 Nov", pain: 6 },
  { day: "02 Dec", pain: 8 },
];

export const painSeries90 = [
  { day: "04 Sep", pain: 4 },
  { day: "22 Sep", pain: 7 },
  { day: "10 Oct", pain: 5 },
  { day: "28 Oct", pain: 8 },
  { day: "12 Nov", pain: 5 },
  { day: "21 Nov", pain: 9 },
  { day: "02 Dec", pain: 8 },
];

export const recentLogs = [
  { id: "1", date: "02 Dec", symptom: "Pelvic pain & fatigue", label: "Hard Day", score: 8 },
  { id: "2", date: "29 Nov", symptom: "Lower back ache & bloating", label: "Moderate", score: 6 },
  { id: "3", date: "25 Nov", symptom: "Mild cramping, rested well", label: "Manageable", score: 3 },
  { id: "4", date: "21 Nov", symptom: "Sharp pelvic flare, nausea", label: "Hard Day", score: 9 },
  { id: "5", date: "17 Nov", symptom: "Fatigue after clinic visit", label: "Moderate", score: 5 },
];

export const latestCheckIn = {
  score: 8,
  location: "Lower abdomen and pelvis",
  symptoms: "Fatigue, bloating and back pain",
  emotion: "Exhausted but hopeful",
  relief: "Rest and prescribed medication",
  insight:
    "Your recent check-ins show that pelvic pain and fatigue have been appearing together. Keeping track of these experiences can help you communicate your symptoms during your next clinic visit.",
};

export const circlePosts = [
  {
    id: "p1",
    handle: "@hopeful_nairobi",
    category: "Endometriosis",
    body: "Siku ngumu leo but I still made tea and sat in the sun. You are allowed to go slow.",
    replies: 12,
    sikuNgumu: false,
  },
  {
    id: "p2",
    handle: "@sister_kisumu",
    category: "PCOS",
    body: "Took my questions list to clinic today. She finally ordered a scan. Ask, dada.",
    replies: 8,
    sikuNgumu: false,
  },
  {
    id: "p3",
    handle: "@still_standing",
    category: "Siku Ngumu",
    body: "Pain is 9 today. I am in bed. If you have a minute, send a short word. I will read them later.",
    replies: 21,
    sikuNgumu: true,
  },
];

export const companionRequests = [
  {
    id: "c1",
    clinic: "Kenyatta National Hospital — Gynaecology",
    date: "08 Dec 2026, 9:00",
    city: "Nairobi",
    status: "Open",
    note: "First specialist follow-up. Lobby only.",
  },
  {
    id: "c2",
    clinic: "Aga Khan University Hospital",
    date: "12 Dec 2026, 14:30",
    city: "Nairobi",
    status: "Matched",
    note: "Scan results appointment.",
  },
];

export const kuelewaReply = {
  question: "What does dysmenorrhea mean?",
  explanation:
    "Dysmenorrhea is the medical word for painful periods. It can be cramping in the lower belly, back, or thighs. For some women with endometriosis or adenomyosis, the pain is more than ordinary period cramps.",
  comfort: [
    "A warm compress on the lower belly can ease cramping.",
    "Rest is a valid plan on a hard day. You do not have to push through.",
  ],
  questions: [
    "Could this pain pattern be related to endometriosis or adenomyosis?",
    "What options exist besides painkillers for flare days?",
    "When should I come back sooner than my next scheduled visit?",
  ],
};

export const sharePass = {
  token: "dc-amina-7k2p",
  window: "Last 30 days",
  averagePain: "6.5/10",
  checkIns: 12,
  hardDays: 4,
  symptoms: ["Pelvic pain", "Fatigue", "Bloating", "Lower back ache"],
  clinicQuestion:
    "Could these recurring pelvic flares around day 18 indicate endometriosis progression?",
};

export const careResources = [
  {
    name: "EndoSisters East Africa Foundation",
    category: "Advocacy",
    city: "Nairobi",
    sha: false,
    notes: "Peer support and advocacy for endometriosis.",
  },
  {
    name: "Njambi Koikai Endometriosis Foundation",
    category: "Advocacy",
    city: "Nairobi",
    sha: false,
    notes: "Awareness and patient education.",
  },
  {
    name: "Kenyatta National Hospital — Gynaecology",
    category: "Clinic",
    city: "Nairobi",
    sha: true,
    notes: "Public specialist clinics. Lobby meetups only.",
  },
  {
    name: "Aga Khan University Hospital — Women’s Health",
    category: "Clinic",
    city: "Nairobi",
    sha: false,
    notes: "Specialist gynaecology and imaging.",
  },
  {
    name: "Jaramogi Oginga Odinga Teaching Hospital",
    category: "Clinic",
    city: "Kisumu",
    sha: true,
    notes: "Public referral hospital. Lobby meetups only.",
  },
];
