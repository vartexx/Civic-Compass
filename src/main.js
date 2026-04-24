import { buildAssistantResult } from "./assistant.js";
import { generateGeminiCoaching } from "./gemini.js";

const form = document.querySelector("#planner-form");
const demoButton = document.querySelector("#demo-button");
const resultNode = document.querySelector("#result");
const statusNode = document.querySelector("#status");
const actionTemplate = document.querySelector("#action-template");
const confidenceInput = form.elements.confidence;
const confusionInput = form.elements.confusion;
const confidenceValue = document.querySelector("#confidence-value");
const confusionValue = document.querySelector("#confusion-value");

syncRangeValue(confidenceInput, confidenceValue);
syncRangeValue(confusionInput, confusionValue);

confidenceInput.addEventListener("input", () => syncRangeValue(confidenceInput, confidenceValue));
confusionInput.addEventListener("input", () => syncRangeValue(confusionInput, confusionValue));

demoButton.addEventListener("click", () => {
  form.elements.name.value = "Harsh";
  form.elements.location.value = "New Delhi, Chandni Chowk";
  form.elements.goal.value = "I want to understand how to verify my voter details and be fully ready before polling day this weekend.";
  form.elements.persona.value = "first_time";
  form.elements.hoursAvailable.value = "1.5";
  form.elements.confidence.value = "2";
  form.elements.confusion.value = "4";
  form.elements.supportLevel.value = "guided";
  form.elements.deadline.value = getTomorrowEveningValue();

  for (const input of form.querySelectorAll('input[name="needs"]')) {
    input.checked = ["documents", "polling", "share"].includes(input.value);
  }

  form.elements.helperEmail.value = "family.member@example.com";
  syncRangeValue(confidenceInput, confidenceValue);
  syncRangeValue(confusionInput, confusionValue);
  statusNode.classList.remove("error");
  statusNode.textContent = "Demo voter context loaded. Generate the guidance when ready.";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearResult();
  statusNode.classList.remove("error");
  statusNode.textContent = "Building your voter guidance plan...";

  try {
    const profile = readFormProfile(form);
    const result = buildAssistantResult(profile);
    renderResult(result);

    const apiKey = form.elements.apiKey.value.trim();
    if (apiKey) {
      statusNode.textContent = "Core voter guidance ready. Asking Gemini for a short civic coaching layer...";
      const coaching = await generateGeminiCoaching(result.profile, result, apiKey);
      appendGeminiCard(coaching);
      statusNode.textContent = "Guidance ready with Gemini personalization.";
    } else {
      statusNode.textContent = "Guidance ready. Add a Gemini key anytime for a personalized civic coaching layer.";
    }
  } catch (error) {
    statusNode.classList.add("error");
    statusNode.textContent = error.message;
  }
});

function readFormProfile(currentForm) {
  const formData = new FormData(currentForm);

  return {
    name: formData.get("name"),
    location: formData.get("location"),
    goal: formData.get("goal"),
    persona: formData.get("persona"),
    deadline: formData.get("deadline"),
    hoursAvailable: formData.get("hoursAvailable"),
    confidence: formData.get("confidence"),
    confusion: formData.get("confusion"),
    supportLevel: formData.get("supportLevel"),
    helperEmail: formData.get("helperEmail"),
    needs: formData.getAll("needs")
  };
}

function renderResult(result) {
  const summaryCard = document.createElement("section");
  summaryCard.className = "summary-card";
  summaryCard.innerHTML = `
    <div class="mode-row">
      <span class="pill">${escapeHtml(result.mode)}</span>
      <span class="pill">${Math.round(result.timeBlock.suggestedMinutes)} minute focus block</span>
    </div>
    <h3 class="headline">${escapeHtml(result.headline)}</h3>
    <p class="summary-copy">${escapeHtml(result.summary)}</p>
  `;

  const rationaleCard = document.createElement("section");
  rationaleCard.className = "list-card";
  rationaleCard.innerHTML = `<h3>Why this guidance fits</h3>${renderList(result.rationale)}`;

  const checklistCard = document.createElement("section");
  checklistCard.className = "list-card";
  checklistCard.innerHTML = `<h3>Next verified steps</h3>${renderList(result.checklist, true)}`;

  const actionsCard = document.createElement("section");
  actionsCard.className = "list-card";
  actionsCard.innerHTML = `<h3>Google-powered actions</h3>`;
  const actionsGrid = document.createElement("div");
  actionsGrid.className = "actions-grid";

  if (result.actions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No extra service actions were required for this profile.";
    actionsGrid.append(empty);
  } else {
    for (const action of result.actions) {
      const fragment = actionTemplate.content.cloneNode(true);
      fragment.querySelector(".action-service").textContent = action.service;
      fragment.querySelector(".action-title").textContent = action.title;
      fragment.querySelector(".action-reason").textContent = action.reason;
      const link = fragment.querySelector(".action-link");
      link.href = action.url;
      link.textContent = `Open ${action.service}`;
      actionsGrid.append(fragment);
    }
  }

  actionsCard.append(actionsGrid);

  const footer = document.createElement("p");
  footer.className = "footer-note";
  footer.textContent =
    "Privacy note: the app never stores your Gemini API key. If you use one, it is sent only to the Gemini API for the current request.";

  resultNode.append(summaryCard, rationaleCard, checklistCard, actionsCard, footer);
}

function appendGeminiCard(text) {
  const geminiCard = document.createElement("section");
  geminiCard.className = "list-card";
  geminiCard.innerHTML = `
    <h3>Gemini civic coaching layer</h3>
    <p class="summary-copy">${escapeHtml(text).replace(/\n/g, "<br />")}</p>
  `;
  resultNode.append(geminiCard);
}

function clearResult() {
  resultNode.innerHTML = "";
}

function renderList(items, ordered = false) {
  const tag = ordered ? "ol" : "ul";
  const listItems = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<${tag}>${listItems}</${tag}>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getTomorrowEveningValue() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(21, 0, 0, 0);
  return toLocalInputValue(date);
}

function toLocalInputValue(date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function syncRangeValue(input, output) {
  output.value = input.value;
  output.textContent = input.value;
}
