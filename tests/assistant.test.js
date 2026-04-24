import test from "node:test";
import assert from "node:assert/strict";

import { buildAssistantResult, normalizeProfile, sanitizeText } from "../src/assistant.js";
import {
  buildCalendarTemplateUrl,
  buildGmailComposeUrl,
  buildGoogleSearchUrl,
  buildMapsSearchUrl
} from "../src/google.js";

test("sanitizeText trims and collapses whitespace", () => {
  const output = sanitizeText("   election   help   now   ");
  assert.equal(output, "election help now");
});

test("normalizeProfile clamps values and preserves election needs", () => {
  const profile = normalizeProfile({
    name: "  Harsh ",
    address: "  123 Main St, Springfield  ",
    goal: " Verify my voter ID ",
    hoursAvailable: "25",
    confidence: "0",
    confusion: "9",
    needs: ["documents", "polling"]
  });

  assert.equal(profile.name, "Harsh");
  assert.equal(profile.address, "123 Main St, Springfield");
  assert.equal(profile.goal, "Verify my voter ID");
  assert.equal(profile.hoursAvailable, 12);
  assert.equal(profile.confidence, 1);
  assert.equal(profile.confusion, 5);
  assert.deepEqual(profile.needs, ["documents", "polling"]);
});

test("assistant selects polling day mode for urgent voting readiness", () => {
  const now = new Date("2026-04-24T12:00:00Z");
  const result = buildAssistantResult(
    {
      name: "Harsh",
      goal: "be ready before polling day",
      location: "New Delhi",
      deadline: "2026-04-25T20:00",
      hoursAvailable: 2,
      confidence: 2,
      confusion: 4,
      supportLevel: "guided",
      needs: ["polling", "transport"],
      helperEmail: "family@example.com"
    },
    now
  );

  assert.equal(result.mode, "Polling Day Mode");
  assert.ok(result.checklist.some((item) => item.includes("polling location")));
  assert.ok(result.actions.some((action) => action.service === "Google Calendar"));
  assert.ok(result.actions.some((action) => action.service === "Google Maps"));
  assert.ok(result.actions.some((action) => action.service === "Google Search"));
  assert.ok(result.actions.some((action) => action.service === "Gmail"));
});

test("assistant selects accessibility mode when support is needed", () => {
  const now = new Date("2026-04-24T09:00:00Z");
  const result = buildAssistantResult(
    {
      goal: "help my grandmother vote safely",
      persona: "senior",
      confidence: 3,
      confusion: 3,
      hoursAvailable: 1.5,
      supportLevel: "balanced",
      needs: ["accessibility"]
    },
    now
  );

  assert.equal(result.mode, "Accessibility Mode");
  assert.ok(result.headline.includes("safest and simplest path"));
  assert.ok(result.actions.some((action) => action.title.includes("accessibility")));
});

test("google URL builders cover search, maps, calendar, and gmail", () => {
  const search = buildGoogleSearchUrl("site:eci.gov.in voter registration");
  const maps = buildMapsSearchUrl("polling station near New Delhi");
  const calendar = buildCalendarTemplateUrl({
    title: "Verify voter documents",
    details: "Check official election process",
    location: "New Delhi",
    start: new Date("2026-04-24T10:00:00Z"),
    end: new Date("2026-04-24T10:30:00Z")
  });
  const gmail = buildGmailComposeUrl({
    to: "family@example.com",
    subject: "Election checklist",
    body: "Can you review this?"
  });

  assert.ok(search.startsWith("https://www.google.com/search?q="));
  assert.ok(maps.startsWith("https://www.google.com/maps/search/?api=1&query="));
  assert.ok(calendar.startsWith("https://calendar.google.com/calendar/render?"));
  assert.ok(gmail.startsWith("https://mail.google.com/mail/?"));
});
