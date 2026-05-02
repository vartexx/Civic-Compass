export const learningModules = [
  {
    id: "registration",
    badge: "Starter",
    title: "Registration Roadmap",
    summary: "Understand the sequence from checking eligibility to verifying your final voter details.",
    bullets: [
      "Know the official registration and correction flow.",
      "Confirm which identity and address details matter.",
      "Reduce form confusion before you begin."
    ],
    searchQuery: "site:eci.gov.in voter registration form 6 correction guide India"
  },
  {
    id: "polling-day",
    badge: "Action",
    title: "Polling-Day Readiness",
    summary: "Get clear on where to go, what to carry, and how to avoid last-minute friction.",
    bullets: [
      "Prepare your ID and time buffer.",
      "Check polling-place or election office guidance.",
      "Build a simple checklist for the day."
    ],
    searchQuery: "site:eci.gov.in polling day checklist voter helpline India"
  },
  {
    id: "myths",
    badge: "Clarity",
    title: "Misinformation Shield",
    summary: "Spot common election myths fast so you stay with trusted process information.",
    bullets: [
      "See myths versus facts in one place.",
      "Avoid unofficial shortcuts and rumor-driven confusion.",
      "Know where to verify the final answer."
    ],
    searchQuery: "site:eci.gov.in election myths facts EVM VVPAT NOTA"
  },
  {
    id: "accessibility",
    badge: "Support",
    title: "Accessible Voting Support",
    summary: "Find assistance options for senior citizens, persons with disabilities, and caregivers.",
    bullets: [
      "Plan mobility support ahead of time.",
      "Check assistance-related guidance.",
      "Turn support needs into concrete next actions."
    ],
    searchQuery: "site:eci.gov.in accessible voting senior citizens pwd India"
  }
];

export const mythCards = [
  {
    myth: "You must carry a voter ID card or you cannot vote.",
    fact: "Election-day identity rules often allow multiple approved photo IDs. The voter ID is useful, but it is not always the only accepted document.",
    sourceQuery: "site:eci.gov.in approved photo identity documents voting India"
  },
  {
    myth: "If you feel confused, it is safer to rely on forwards and social posts.",
    fact: "Election misinformation spreads quickly. Official portals and verified election guidance should be your first stop for registration, timing, and polling information.",
    sourceQuery: "site:eci.gov.in official voter guidance India"
  },
  {
    myth: "Accessibility help has to be figured out at the last minute.",
    fact: "Support planning works best before polling day. Voters who need assistance should check official options early and build travel or support plans ahead of time.",
    sourceQuery: "site:eci.gov.in accessible voting pwd senior citizens India"
  },
  {
    myth: "Knowing the date is enough to be ready.",
    fact: "Real readiness usually includes document clarity, location clarity, time planning, and knowing which official source to trust when something changes.",
    sourceQuery: "site:eci.gov.in polling day preparation India"
  }
];

export const readinessQuestions = [
  {
    id: "registered",
    prompt: "Do you know your current voter-registration status?",
    options: [
      { value: "yes", label: "Yes, I already know", score: 20 },
      { value: "unsure", label: "I am not fully sure", score: 10 },
      { value: "no", label: "No, I need help checking", score: 0 }
    ]
  },
  {
    id: "documents",
    prompt: "Do you know which documents or IDs you may need?",
    options: [
      { value: "yes", label: "Yes, I know what to carry", score: 20 },
      { value: "partial", label: "I know some, but not all", score: 10 },
      { value: "no", label: "No, I still need clarity", score: 0 }
    ]
  },
  {
    id: "location",
    prompt: "Do you know how you will confirm your polling location or election office?",
    options: [
      { value: "yes", label: "Yes, I already know the route", score: 20 },
      { value: "lookup", label: "I plan to look it up soon", score: 10 },
      { value: "no", label: "No, I have not checked yet", score: 0 }
    ]
  },
  {
    id: "sources",
    prompt: "Are you using trusted official election sources first?",
    options: [
      { value: "yes", label: "Yes, mostly official sources", score: 20 },
      { value: "mixed", label: "A mix of official and unofficial sources", score: 10 },
      { value: "no", label: "Not really, I still rely on random sources", score: 0 }
    ]
  },
  {
    id: "support",
    prompt: "If you need transport or accessibility support, is that already planned?",
    options: [
      { value: "planned", label: "Yes, it is already planned", score: 20 },
      { value: "not-needed", label: "I do not need extra support", score: 20 },
      { value: "pending", label: "I may need help and it is not planned yet", score: 0 }
    ]
  }
];

export const walkthroughSteps = [
  {
    title: "Step 1: Verify the task",
    body: "Start by naming the exact election task: registration, document verification, polling-place lookup, or accessibility planning."
  },
  {
    title: "Step 2: Trust the source",
    body: "Anchor your next move to official election guidance before asking social media or informal groups."
  },
  {
    title: "Step 3: Convert information into action",
    body: "Set a reminder, open the official search result, or map the route so the task becomes real work."
  },
  {
    title: "Step 4: Share when useful",
    body: "If the process still feels unclear, draft a message to a helper or family member and ask for one specific form of support."
  }
];

export const officialLinks = [
  {
    title: "Election Commission of India",
    summary: "Primary official source for election schedules, press releases, voter resources, and civic guidance.",
    url: "https://www.eci.gov.in/",
    tag: "Official"
  },
  {
    title: "Voters' Service Portal",
    summary: "Useful for registration-related guidance, corrections, and voter-service workflows.",
    url: "https://voters.eci.gov.in/",
    tag: "Registration"
  },
  {
    title: "Electoral Search",
    summary: "Helpful for checking voter details and verifying election-related identity records.",
    url: "https://electoralsearch.eci.gov.in/",
    tag: "Verification"
  },
  {
    title: "cVIGIL",
    summary: "Supports complaint and election-violation reporting through the official election workflow.",
    url: "https://play.google.com/store/apps/details?id=in.nic.eci.cvigil",
    tag: "Reporting"
  }
];

export const evmDemoCandidates = [
  { id: "lotus", name: "Candidate A", symbol: "Lotus", color: "#d47631" },
  { id: "hand", name: "Candidate B", symbol: "Hand", color: "#17624e" },
  { id: "book", name: "Candidate C", symbol: "Book", color: "#355f8a" },
  { id: "wheel", name: "Candidate D", symbol: "Wheel", color: "#7f4f24" },
  { id: "nota", name: "NOTA", symbol: "None of the Above", color: "#20303d" }
];

export function evaluateReadiness(answers) {
  const normalized = Object.fromEntries(
    Object.entries(answers).map(([key, value]) => [key, typeof value === "string" ? value.trim() : ""])
  );

  let total = 0;

  for (const question of readinessQuestions) {
    const answer = normalized[question.id];
    const option = question.options.find((item) => item.value === answer);

    if (!option) {
      throw new Error("Please answer every readiness question.");
    }

    total += option.score;
  }

  const nextSteps = [];

  if (normalized.registered !== "yes") {
    nextSteps.push("Check your registration status through a trusted official election source.");
  }

  if (normalized.documents !== "yes") {
    nextSteps.push("Confirm the document or photo-ID rules before polling day.");
  }

  if (normalized.location === "no") {
    nextSteps.push("Use location guidance early so travel does not become the blocker.");
  }

  if (normalized.sources !== "yes") {
    nextSteps.push("Switch to official election guidance first to reduce misinformation risk.");
  }

  if (normalized.support === "pending") {
    nextSteps.push("Arrange accessibility, caregiver, or transport support before the final day.");
  }

  const band = total >= 85
    ? {
        label: "Ready to act",
        summary: "You already have most of the core voting logistics under control. Focus on final verification and reminders."
      }
    : total >= 55
      ? {
          label: "Almost ready",
          summary: "You have a solid base, but a few missing details could still create friction if left too late."
        }
      : {
          label: "Needs guided follow-through",
          summary: "The basics are not fully locked in yet, so the best next move is to close the most practical gaps first."
        };

  return {
    score: total,
    label: band.label,
    summary: band.summary,
    nextSteps
  };
}
