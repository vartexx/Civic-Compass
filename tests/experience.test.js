import test from "node:test";
import assert from "node:assert/strict";

import { evaluateReadiness, learningModules, mythCards, readinessQuestions, walkthroughSteps } from "../src/experience.js";

test("experience data exports are populated", () => {
  assert.ok(learningModules.length >= 4);
  assert.ok(mythCards.length >= 4);
  assert.ok(readinessQuestions.length >= 5);
  assert.ok(walkthroughSteps.length >= 4);
});

test("evaluateReadiness returns a strong readiness band for complete answers", () => {
  const result = evaluateReadiness({
    registered: "yes",
    documents: "yes",
    location: "yes",
    sources: "yes",
    support: "planned"
  });

  assert.equal(result.score, 100);
  assert.equal(result.label, "Ready to act");
  assert.equal(result.nextSteps.length, 0);
});

test("evaluateReadiness suggests practical follow-through when answers are weak", () => {
  const result = evaluateReadiness({
    registered: "no",
    documents: "no",
    location: "no",
    sources: "no",
    support: "pending"
  });

  assert.equal(result.score, 0);
  assert.equal(result.label, "Needs guided follow-through");
  assert.ok(result.nextSteps.some((step) => step.includes("registration status")));
  assert.ok(result.nextSteps.some((step) => step.includes("official election guidance")));
});

test("evaluateReadiness throws when answers are incomplete", () => {
  assert.throws(
    () => evaluateReadiness({
      registered: "yes"
    }),
    /Please answer every readiness question/
  );
});
