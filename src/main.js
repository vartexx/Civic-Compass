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
const googleServicesConfigPromise = loadGoogleServicesConfig();

syncRangeValue(confidenceInput, confidenceValue);
syncRangeValue(confusionInput, confusionValue);

confidenceInput.addEventListener("input", () => syncRangeValue(confidenceInput, confidenceValue));
confusionInput.addEventListener("input", () => syncRangeValue(confusionInput, confusionValue));

demoButton.addEventListener("click", () => {
  form.elements.name.value = "Harsh";
  form.elements.location.value = "New Delhi, Chandni Chowk";
  form.elements.address.value = "";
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

    const googleServicesConfig = await googleServicesConfigPromise;
    await appendGoogleCivicSection(profile, googleServicesConfig);

    const apiKey = form.elements.apiKey.value.trim();
    if (apiKey) {
      statusNode.textContent = "Core voter guidance ready. Asking Gemini for a short civic coaching layer...";
      const coaching = await generateGeminiCoaching(result.profile, result, apiKey);
      appendGeminiCard(coaching);
      statusNode.textContent = "Guidance ready with Gemini personalization.";
    } else {
      statusNode.textContent = googleServicesConfig.googleCivicInformationApiConfigured
        ? "Guidance ready with live Google service support."
        : "Guidance ready. Add a Gemini key or deploy with GOOGLE_CIVIC_API_KEY for richer Google-backed guidance.";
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
    address: formData.get("address"),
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
    "Privacy note: the app never stores your Gemini API key. Cloud Run can optionally use a server-side Google Civic Information API key for live official election lookup.";

  resultNode.append(summaryCard, rationaleCard, checklistCard, actionsCard, footer);
}

async function appendGoogleCivicSection(profile, googleServicesConfig) {
  const card = document.createElement("section");
  card.className = "list-card";
  card.innerHTML = `<h3>Live Google civic data</h3>`;
  resultNode.append(card);

  if (!googleServicesConfig.googleCivicInformationApiConfigured) {
    card.innerHTML += `
      <p class="lookup-warning">
        The Google Civic Information API route is wired on the backend, but this deployment is not configured yet.
        Add <code>GOOGLE_CIVIC_API_KEY</code> to Cloud Run to enable live official election lookup.
      </p>
    `;
    return;
  }

  if (!profile.address) {
    card.innerHTML += `
      <p class="empty-state">
        Add a full address to use the Google Civic Information API lookup. This is especially useful for supported elections where polling places,
        election officials, and ballot context are available from Google's civic data service.
      </p>
    `;
    return;
  }

  card.innerHTML += `<p class="summary-copy">Fetching official election data from the Google Civic Information API...</p>`;

  try {
    const [electionsResponse, voterInfoResponse] = await Promise.all([
      fetch("/api/civic/elections"),
      fetch(`/api/civic/voterinfo?address=${encodeURIComponent(profile.address)}`)
    ]);

    const electionsData = await electionsResponse.json();
    const voterInfoData = await voterInfoResponse.json();

    if (!electionsResponse.ok || !voterInfoResponse.ok) {
      const details = voterInfoData.details || electionsData.details || "The live civic lookup did not return supported data for this address.";
      card.innerHTML = `
        <h3>Live Google civic data</h3>
        <p class="lookup-warning">${escapeHtml(details)}</p>
      `;
      return;
    }

    const elections = Array.isArray(electionsData.elections) ? electionsData.elections.slice(0, 3) : [];
    const pollingLocations = Array.isArray(voterInfoData.pollingLocations) ? voterInfoData.pollingLocations : [];
    const earlyVoteSites = Array.isArray(voterInfoData.earlyVoteSites) ? voterInfoData.earlyVoteSites : [];
    const officials = Array.isArray(voterInfoData.state) ? voterInfoData.state.slice(0, 2) : [];
    const contests = Array.isArray(voterInfoData.contests) ? voterInfoData.contests.slice(0, 4) : [];
    const currentElection = voterInfoData.election || elections[0];

    card.innerHTML = `
      <h3>Live Google civic data</h3>
      <div class="lookup-summary">
        <div class="lookup-meta">
          <span class="pill">Google Civic Information API</span>
          ${currentElection ? `<span class="pill">${escapeHtml(currentElection.name || "Supported election")}</span>` : ""}
        </div>
        <p class="summary-copy">
          This section is being filled by a live Google API call on Cloud Run. It helps the assistant move from generic guidance
          to official election context for supported lookups.
        </p>
      </div>
      <div class="lookup-grid">
        <article class="lookup-column">
          <h4>Election snapshot</h4>
          ${currentElection ? `
            <p class="lookup-item"><strong>Name:</strong> ${escapeHtml(currentElection.name || "N/A")}</p>
            <p class="lookup-item"><strong>Election day:</strong> ${escapeHtml(currentElection.electionDay || "N/A")}</p>
          ` : `<p class="lookup-item">No current election metadata was returned.</p>`}
          <p class="lookup-item"><strong>Returned elections:</strong> ${elections.length}</p>
          <p class="lookup-item"><strong>Polling locations:</strong> ${pollingLocations.length}</p>
          <p class="lookup-item"><strong>Early vote sites:</strong> ${earlyVoteSites.length}</p>
        </article>
        <article class="lookup-column">
          <h4>Official contacts</h4>
          ${renderOfficials(officials)}
        </article>
        <article class="lookup-column">
          <h4>Contests and ballot context</h4>
          ${renderContests(contests)}
        </article>
      </div>
    `;
  } catch (error) {
    card.innerHTML = `
      <h3>Live Google civic data</h3>
      <p class="lookup-warning">${escapeHtml(error.message || "Unable to load live civic data right now.")}</p>
    `;
  }
}

function renderOfficials(officials) {
  if (!officials.length) {
    return `<p class="lookup-item">No official contact block was returned for this lookup.</p>`;
  }

  const items = [];

  for (const stateEntry of officials) {
    const body = stateEntry.electionAdministrationBody || {};
    items.push(`
      <div class="lookup-entry">
        <strong>${escapeHtml(body.name || stateEntry.name || "Election administration body")}</strong>
        <p>${escapeHtml(body.electionInfoUrl || body.votingLocationFinderUrl || "Official election contact data returned.")}</p>
      </div>
    `);
  }

  return items.join("");
}

function renderContests(contests) {
  if (!contests.length) {
    return `<p class="lookup-item">No contest summary was returned for this address.</p>`;
  }

  const items = contests.map((contest) => `
    <div class="lookup-entry">
      <strong>${escapeHtml(contest.office || contest.referendumTitle || "Contest")}</strong>
      <p>${escapeHtml(contest.level?.[0] || contest.type || "Election contest context from Google civic data.")}</p>
    </div>
  `);

  return items.join("");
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

async function loadGoogleServicesConfig() {
  try {
    const response = await fetch("/api/google-services");
    if (!response.ok) {
      throw new Error("Unable to inspect the Google service configuration.");
    }

    return await response.json();
  } catch {
    return {
      cloudRunReady: false,
      googleCivicInformationApiConfigured: false,
      geminiClientSideSupported: true
    };
  }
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
