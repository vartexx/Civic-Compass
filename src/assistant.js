import {
  buildCalendarTemplateUrl,
  buildGmailComposeUrl,
  buildGoogleSearchUrl,
  buildMapsSearchUrl
} from "./google.js";

export function sanitizeText(value, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.replace(/\s+/g, " ").trim().slice(0, 280);
}

function clampScale(value, fallback) {
  const numeric = Number(value);

  if (!Number.isFinite(numeric)) {
    return fallback;
  }

  return Math.min(5, Math.max(1, Math.round(numeric)));
}

function hoursUntil(deadline, now = new Date()) {
  if (!deadline) {
    return null;
  }

  const deadlineDate = new Date(deadline);

  if (Number.isNaN(deadlineDate.getTime())) {
    return null;
  }

  return (deadlineDate.getTime() - now.getTime()) / 3600000;
}

function pickMode(profile, deadlineHours) {
  if (profile.persona === "senior" || profile.needs.includes("accessibility")) {
    return "Accessibility Mode";
  }

  if (
    (deadlineHours !== null && deadlineHours <= 48) ||
    profile.needs.includes("polling") ||
    profile.needs.includes("transport")
  ) {
    return "Polling Day Mode";
  }

  if (
    profile.needs.includes("registration") ||
    profile.needs.includes("documents") ||
    /register|document|id|epic|enrol/i.test(profile.goal)
  ) {
    return "Document Mode";
  }

  if (profile.confidence <= 2 || profile.confusion >= 4) {
    return "Orientation Mode";
  }

  return "Action Mode";
}

function personaTone(persona) {
  if (persona === "worker") {
    return "Keep the plan short, practical, and easy to fit around a busy workday.";
  }

  if (persona === "senior") {
    return "Prioritize clarity, accessibility, and support options over information overload.";
  }

  return "Assume this is a first-time or less-confident voter who needs simple guidance.";
}

function buildChecklist(profile, mode, deadlineHours) {
  const checklist = [];

  if (mode === "Orientation Mode") {
    checklist.push("Start with the official election overview so the process feels predictable.");
    checklist.push("Write down the one election task you need to finish first: register, verify, or locate.");
  }

  if (mode === "Document Mode") {
    checklist.push("Verify which voter documents or ID details are needed before taking any action.");
    checklist.push("Check whether your name, address, and constituency details are accurate.");
  }

  if (mode === "Polling Day Mode") {
    checklist.push("Confirm your polling location and expected travel route before election day.");
    checklist.push("Prepare your ID and leave enough buffer time so the trip does not become the blocker.");
  }

  if (mode === "Accessibility Mode") {
    checklist.push("Check available assistance for senior citizens, persons with disabilities, or caregivers.");
    checklist.push("Plan transport and support early so polling day stays calm and manageable.");
  }

  if (profile.confusion >= 4) {
    checklist.push("Avoid jumping between unofficial sources. Stick to one trusted official guide first.");
  }

  if (deadlineHours !== null && deadlineHours <= 72) {
    checklist.push("Set a reminder now so the final step is completed before the deadline window closes.");
  }

  if (profile.needs.includes("share")) {
    checklist.push("Share the checklist with a family member, volunteer, or local support person.");
  }

  return checklist;
}

function buildRationale(profile, mode, deadlineHours) {
  const reasons = [];

  if (deadlineHours !== null) {
    if (deadlineHours <= 48) {
      reasons.push("The important date is close, so the assistant prioritizes readiness over broad education.");
    } else if (deadlineHours <= 168) {
      reasons.push("There is still time to learn and verify details, but action should start now.");
    } else {
      reasons.push("There is enough runway to focus on clear education before the final step.");
    }
  } else {
    reasons.push("No important date was provided, so the assistant defaults to foundational election guidance.");
  }

  if (profile.confidence <= 2) {
    reasons.push("Confidence is low, so the response explains the process in simpler, lower-friction steps.");
  }

  if (profile.confusion >= 4) {
    reasons.push("Confusion is high, so the assistant narrows the next step to trusted official sources.");
  }

  if (profile.supportLevel === "guided") {
    reasons.push("You asked for more guided support, so the plan leans toward reminders and shareable actions.");
  }

  reasons.push(personaTone(profile.persona));
  reasons.push(`${mode} fits the strongest need in your current election journey.`);

  return reasons;
}

function buildTimeBlock(profile, deadlineHours, now = new Date()) {
  const start = new Date(now);
  start.setMinutes(start.getMinutes() + 20);

  const reviewMinutes = profile.confidence <= 2 ? 35 : profile.confusion >= 4 ? 40 : 25;
  const usableMinutes = Math.max(20, Math.floor(profile.hoursAvailable * 60 * 0.5));
  const maxWindow = deadlineHours !== null && deadlineHours > 0 ? Math.max(1, deadlineHours) : 4;
  const suggestedMinutes = Math.min(reviewMinutes, usableMinutes, Math.max(20, Math.floor(maxWindow * 60 * 0.25)));
  const end = new Date(start.getTime() + suggestedMinutes * 60000);

  return { start, end, suggestedMinutes };
}

function buildHeadline(profile, mode) {
  if (mode === "Polling Day Mode") {
    return `Get polling-day ready for ${profile.goal.toLowerCase()} without last-minute confusion.`;
  }

  if (mode === "Document Mode") {
    return `Turn ${profile.goal.toLowerCase()} into a clear document-and-verification checklist.`;
  }

  if (mode === "Accessibility Mode") {
    return `Plan the safest and simplest path through ${profile.goal.toLowerCase()}.`;
  }

  return `Build confidence around ${profile.goal.toLowerCase()} one trusted step at a time.`;
}

function buildActionCards(profile, timeBlock, mode) {
  const locationHint = profile.location || "my area";
  const actions = [];
  const reminderTitle =
    mode === "Polling Day Mode"
      ? "Election day readiness check"
      : mode === "Document Mode"
        ? "Verify voter documents"
        : "Election education follow-up";

  const officialGuideQuery =
    mode === "Polling Day Mode"
      ? `site:eci.gov.in polling day checklist voter helpline ${locationHint}`
      : mode === "Document Mode"
        ? `site:eci.gov.in voter registration required documents ${locationHint}`
        : mode === "Accessibility Mode"
          ? `site:eci.gov.in accessible voting senior citizens pwd ${locationHint}`
          : `site:eci.gov.in how to vote election process explained ${locationHint}`;

  actions.push({
    service: "Google Search",
    title: "Open an official election guide",
    reason: "This keeps the learning anchored to official election information instead of random social posts.",
    url: buildGoogleSearchUrl(officialGuideQuery)
  });

  actions.push({
    service: "Google Calendar",
    title: "Set a reminder for the next election step",
    reason: "A reminder turns voter awareness into follow-through before the deadline slips.",
    url: buildCalendarTemplateUrl({
      title: reminderTitle,
      details: `Goal: ${profile.goal}. Mode: ${mode}. Check official election guidance and complete the next verified step.`,
      location: profile.location,
      start: timeBlock.start,
      end: timeBlock.end
    })
  });

  if (
    mode === "Polling Day Mode" ||
    mode === "Accessibility Mode" ||
    profile.needs.includes("polling") ||
    profile.needs.includes("transport")
  ) {
    actions.push({
      service: "Google Maps",
      title: "Find a polling-related help location",
      reason: "Location clarity helps reduce polling-day friction, especially when time or mobility matters.",
      url: buildMapsSearchUrl(`polling station, election office, or voter help center near ${locationHint}`)
    });
  }

  if (profile.needs.includes("registration") || profile.needs.includes("documents")) {
    actions.push({
      service: "Google Search",
      title: "Look up registration and document FAQs",
      reason: "This helps the voter confirm what documents are needed before making the trip.",
      url: buildGoogleSearchUrl(`site:eci.gov.in voter registration faq documents epic ${locationHint}`)
    });
  }

  if (profile.needs.includes("accessibility")) {
    actions.push({
      service: "Google Search",
      title: "Check accessibility and assisted voting options",
      reason: "Support options are easier to use when understood before the final day.",
      url: buildGoogleSearchUrl(`site:eci.gov.in voter assistance accessibility pwd senior citizens ${locationHint}`)
    });
  }

  if (profile.helperEmail) {
    actions.push({
      service: "Gmail",
      title: "Draft a help or awareness message",
      reason: "This makes it easier to ask for help or share the verified election checklist with someone you trust.",
      url: buildGmailComposeUrl({
        to: profile.helperEmail,
        subject: "Can you help me review this election checklist?",
        body: `Hi,\n\nI am trying to complete this election step: ${profile.goal}.\n\nCould you help me verify the official process, documents, or polling details?\n\nThanks.`
      })
    });
  }

  return actions;
}

export function normalizeProfile(raw = {}) {
  const needs = Array.isArray(raw.needs)
    ? raw.needs.filter(Boolean)
    : typeof raw.needs === "string" && raw.needs
      ? [raw.needs]
      : [];

  const hoursAvailable = Number.isFinite(Number(raw.hoursAvailable))
    ? Math.min(12, Math.max(0.5, Number(raw.hoursAvailable)))
    : 1.5;

  return {
    name: sanitizeText(raw.name, "Citizen"),
    location: sanitizeText(raw.location, ""),
    address: sanitizeText(raw.address, ""),
    goal: sanitizeText(raw.goal),
    persona: ["first_time", "worker", "senior"].includes(raw.persona)
      ? raw.persona
      : "first_time",
    deadline: sanitizeText(raw.deadline, ""),
    hoursAvailable,
    confidence: clampScale(raw.confidence, 3),
    confusion: clampScale(raw.confusion, 3),
    supportLevel: ["guided", "balanced", "quick"].includes(raw.supportLevel)
      ? raw.supportLevel
      : "balanced",
    needs,
    helperEmail: sanitizeText(raw.helperEmail, "")
  };
}

export function buildAssistantResult(rawProfile, now = new Date()) {
  const profile = normalizeProfile(rawProfile);

  if (!profile.goal) {
    throw new Error("Please enter the election question or task you want help with.");
  }

  const deadlineHours = hoursUntil(profile.deadline, now);
  const mode = pickMode(profile, deadlineHours);
  const checklist = buildChecklist(profile, mode, deadlineHours);
  const rationale = buildRationale(profile, mode, deadlineHours);
  const timeBlock = buildTimeBlock(profile, deadlineHours, now);
  const actions = buildActionCards(profile, timeBlock, mode);

  return {
    profile,
    mode,
    rationale,
    checklist,
    timeBlock,
    actions,
    headline: buildHeadline(profile, mode),
    summary: `${profile.name}, ${mode.toLowerCase()} is the best fit right now. Focus on one verified election step, use official sources first, and convert the information into a concrete next action.`
  };
}
