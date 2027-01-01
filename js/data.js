// Every company, person, job and number here is invented.
//
// Dates are stored as "days ago" instead of fixed dates, so the prototype
// looks the same whenever someone opens it.
//
// replyDays: how many days this employer took to answer past applicants.
// pastApplicants: how many people those replies came from, answered or not.

const SEED = [
  {
    id: "fernhill",
    company: "Fernhill Robotics",
    role: "Software Engineer Intern",
    location: "Pittsburgh, PA",
    stage: "applied",
    recruiter: "Dana Whitlock",
    replyDays: [4, 5, 6, 7, 7, 8, 9, 9, 10, 10, 11, 12, 13, 14, 15, 16, 16, 19, 22, 27],
    pastApplicants: 34,
    events: [{ type: "applied", daysAgo: 21 }, { type: "opened", daysAgo: 15 }],
  },
  {
    id: "larkspur",
    company: "Larkspur Systems",
    role: "Frontend Engineering Intern",
    location: "Remote, US",
    stage: "applied",
    recruiter: "Theo Marsh",
    replyDays: [9, 10, 11, 12, 12, 13, 14, 15, 15, 16, 17, 18, 18, 21, 25],
    pastApplicants: 22,
    events: [{ type: "applied", daysAgo: 12 }, { type: "opened", daysAgo: 3 }],
  },
  {
    id: "tidemark",
    company: "Tidemark Analytics",
    role: "Data Engineering Intern",
    location: "Chicago, IL",
    stage: "applied",
    recruiter: "Inez Calloway",
    replyDays: [6, 8, 9, 11, 12, 13, 14, 16, 18, 24],
    pastApplicants: 19,
    events: [{ type: "applied", daysAgo: 6 }],
  },
  {
    id: "mosswood",
    company: "Mosswood Energy",
    role: "Embedded Software Intern",
    location: "Denver, CO",
    stage: "applied",
    recruiter: "Priit Saar",
    replyDays: [9, 30], // too few to estimate from
    pastApplicants: 3,
    events: [{ type: "applied", daysAgo: 18 }],
  },
  {
    id: "palegrove",
    company: "Palegrove Health",
    role: "Product Engineering Intern",
    location: "Boston, MA",
    stage: "applied",
    recruiter: "Simone Achterberg",
    replyDays: [5, 7, 8, 9, 11, 12, 14, 15, 17, 20],
    pastApplicants: 41,
    events: [{ type: "applied", daysAgo: 34 }, { type: "jobClosed", daysAgo: 12 }],
  },
  {
    id: "copperline",
    company: "Copperline Games",
    role: "Tools Programmer Intern",
    location: "Austin, TX",
    stage: "applied",
    external: true, // applied on the employer's own site
    recruiter: null,
    replyDays: [],
    pastApplicants: 0,
    events: [{ type: "applied", daysAgo: 9 }],
  },
  {
    id: "harborpine",
    company: "Harbor & Pine Credit Union",
    role: "QA Automation Intern",
    location: "Portland, OR",
    stage: "interviewing",
    recruiter: "Lucille Brandt",
    replyDays: [5, 6, 8, 9, 10, 12, 14],
    pastApplicants: 11,
    events: [
      { type: "applied", daysAgo: 19 },
      { type: "opened", daysAgo: 13 },
      { type: "interview", daysAgo: 4 },
    ],
  },
  {
    id: "brightkettle",
    company: "Bright Kettle Studio",
    role: "Web Developer Intern",
    location: "Remote, US",
    stage: "declined",
    recruiter: "Owen Falk",
    replyDays: [6, 7, 9, 10, 11, 13],
    pastApplicants: 9,
    events: [
      { type: "applied", daysAgo: 20 },
      { type: "opened", daysAgo: 14 },
      { type: "declined", daysAgo: 9 },
    ],
  },
  {
    id: "quillfeather",
    company: "Quillfeather Press",
    role: "Platform Engineering Intern",
    location: "New York, NY",
    stage: "saved",
    closesInDays: 9,
    events: [{ type: "saved", daysAgo: 2 }],
  },
  {
    id: "sablecreek",
    company: "Sable Creek Maps",
    role: "Geospatial Software Intern",
    location: "Seattle, WA",
    stage: "saved",
    closesInDays: 16,
    events: [{ type: "saved", daysAgo: 5 }],
  },
];

if (typeof module !== "undefined") module.exports = SEED;
