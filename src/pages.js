import { getAuthSnapshot, openAuthModal } from "./auth.js";
import { buildAssistantResult } from "./assistant.js";
import { getFirebaseState, loadSavedPlans, savePlanToFirebase } from "./firebase.js";
import {
  eciLocations,
  electionDates,
  evmCandidates,
  firstTimeVoterSteps,
  mythsAndFacts,
  officialLinks,
  parliamentInfo,
  presidentInfo,
  quickFacts,
  quizQuestions,
  registrationSteps,
  statesData,
  translateSamples,
  updatesData,
  votingSteps
} from "./data.js";
import {
  evaluateReadiness,
  learningModules,
  readinessQuestions,
  walkthroughSteps
} from "./experience.js";
import { generateGeminiCoaching } from "./gemini.js";
import { buildGoogleSearchUrl } from "./google.js";

export function createRoutes(context) {
  return {
    "/": {
      title: "Home",
      render: renderHomePage
    },
    "/ai-assistant": {
      title: "AI Assistant",
      render: renderAssistantPage,
      init: () => initAssistantPage(context)
    },
    "/eci-map": {
      title: "ECI Map",
      render: renderEciMapPage,
      init: initEciMapPage
    },
    "/quiz": {
      title: "Quiz",
      render: renderQuizPage,
      init: initQuizPage
    },
    "/translate": {
      title: "Translate",
      render: renderTranslatePage,
      init: () => initTranslatePage(context)
    },
    "/profile": {
      title: "Profile",
      render: renderProfilePage,
      init: initProfilePage
    },
    "/how-to-vote": {
      title: "How To Vote",
      render: renderHowToVotePage
    },
    "/registration": {
      title: "Registration",
      render: renderRegistrationPage
    },
    "/first-time-voter": {
      title: "First-Time Voter",
      render: renderFirstTimeVoterPage
    },
    "/myths": {
      title: "Myths vs Facts",
      render: renderMythsPage
    },
    "/states": {
      title: "States & UTs",
      render: renderStatesPage,
      init: initStatesPage
    },
    "/parliament": {
      title: "Parliament",
      render: renderParliamentPage
    },
    "/president": {
      title: "President",
      render: renderPresidentPage
    },
    "/updates": {
      title: "Updates",
      render: renderUpdatesPage
    },
    "/official-links": {
      title: "Official Links",
      render: renderOfficialLinksPage
    },
    "/booth-finder": {
      title: "Booth Finder",
      render: renderBoothFinderPage,
      init: initBoothFinderPage
    },
    "/evm-demo": {
      title: "EVM Demo",
      render: renderEvmDemoPage,
      init: initEvmDemoPage
    }
  };
}

function renderHomePage() {
  return `
    <section class="hero portal-hero">
      <div class="hero-grid home-hero-grid">
        <div class="hero-copy-wrap">
          <p class="eyebrow">India's AI-powered election education platform</p>
          <h1>Your <span class="accent-text">Vote</span> Builds <span class="primary-text">Democracy</span></h1>
          <p class="hero-copy">
            Understand elections, register to vote, verify voter details, and participate with more confidence through
            routed learning pages, official resources, and an AI assistant that explains the next practical step.
          </p>
          <div class="button-row hero-actions">
            <a href="#/how-to-vote" class="primary-btn route-btn">Start Voting Guide</a>
            <a href="#/registration" class="ghost-btn route-btn">Check Registration</a>
            <a href="#/ai-assistant" class="primary-btn route-btn alt-action">Ask AI Assistant</a>
          </div>
        </div>
        <aside class="hero-card dark-card">
          <p class="card-kicker">Portal snapshot</p>
          <h2>From awareness to action</h2>
          <div class="signal-stack">
            <div class="signal-card">
              <strong>Learn in sections</strong>
              <span>How to vote, registration, myths, Parliament, President, and state-level election context.</span>
            </div>
            <div class="signal-card">
              <strong>Use live helpers</strong>
              <span>Google Civic integration, Maps route-outs, Calendar-ready dates, and official links.</span>
            </div>
            <div class="signal-card">
              <strong>Practice safely</strong>
              <span>Awareness quiz, readiness score, booth finder, and EVM demo are separated into their own pages.</span>
            </div>
          </div>
        </aside>
      </div>

      <div class="hero-stat-grid">
        ${quickFacts.map((fact) => `
          <article class="stat-card portal-stat-card">
            <span class="stat-value">${escapeHtml(fact.value)}</span>
            <span class="stat-label">${escapeHtml(fact.label)}</span>
            <small>${escapeHtml(fact.desc)}</small>
          </article>
        `).join("")}
        <article class="stat-card portal-stat-card">
          <span class="stat-value">1950</span>
          <span class="stat-label">Voter helpline</span>
          <small>National voter support number</small>
        </article>
        <article class="stat-card portal-stat-card">
          <span class="stat-value">28 + 8</span>
          <span class="stat-label">States and UTs</span>
          <small>Tracked in the portal's election table</small>
        </article>
      </div>
    </section>

    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">Explore</span>
          <h2 class="section-title">Navigate the full election portal</h2>
          <p class="section-subtitle">This structure now mirrors the reference app's routed experience instead of keeping everything on one page.</p>
        </div>
        <div class="grid grid-3 portal-grid">
          ${[
            { href: "#/ai-assistant", title: "AI Assistant", emoji: "🤖", desc: "Personalized election education guidance with Google-backed actions." },
            { href: "#/eci-map", title: "ECI Map", emoji: "🗺️", desc: "Election office pointers, booth planning, and map-based next steps." },
            { href: "#/quiz", title: "Quiz Center", emoji: "🧠", desc: "Awareness questions plus a readiness score for practical follow-through." },
            { href: "#/translate", title: "Translate", emoji: "🌐", desc: "Multi-language support with the Google Translate widget and sample text prompts." },
            { href: "#/states", title: "States & UTs", emoji: "🏛️", desc: "Browse legislative and parliamentary seat context across India." },
            { href: "#/evm-demo", title: "EVM Demo", emoji: "🗳️", desc: "Practice the button-press and VVPAT confirmation flow." }
          ].map((card) => `
            <a class="portal-link-card" href="${card.href}">
              <span class="portal-link-emoji">${card.emoji}</span>
              <h3>${escapeHtml(card.title)}</h3>
              <p>${escapeHtml(card.desc)}</p>
            </a>
          `).join("")}
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">Why vote</span>
          <h2 class="section-title">Why your participation matters</h2>
          <p class="section-subtitle">The reference experience leaned heavily on motivation and civic grounding, so this route keeps that emphasis.</p>
        </div>
        <div class="grid grid-3">
          <article class="card info-card">
            <h3>Shape governance</h3>
            <p>Your vote influences who makes laws and decisions that affect education, healthcare, infrastructure, and civil life.</p>
          </article>
          <article class="card info-card">
            <h3>Protect your rights</h3>
            <p>Participating keeps elected leaders accountable and strengthens democratic legitimacy.</p>
          </article>
          <article class="card info-card">
            <h3>Build the future</h3>
            <p>Each election is a chance to choose direction, priorities, and public leadership.</p>
          </article>
        </div>
      </div>
    </section>
  `;
}

function renderAssistantPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">AI Assistant</span>
          <h2 class="section-title">Election guidance with explainable logic</h2>
          <p class="section-subtitle">This route keeps your strongest original feature: the assistant remains deterministic first, then optionally adds Gemini coaching and live Google civic data.</p>
        </div>
        <div class="layout">
          <section class="panel form-panel" aria-labelledby="planner-title">
            <div class="panel-head">
              <h2 id="planner-title">Build your voter guidance plan</h2>
              <p>Share the context and the assistant will pick the clearest next path, not just generic information.</p>
            </div>

            <div class="planner-intro">
              <article>
                <p class="mini-kicker">Input</p>
                <strong>Describe the civic need</strong>
                <span>Question, location, urgency, confidence, and support needs.</span>
              </article>
              <article>
                <p class="mini-kicker">Output</p>
                <strong>Get a verified next step</strong>
                <span>Focused explanation, rationale, and one-click Google actions.</span>
              </article>
              <article>
                <p class="mini-kicker">Google data</p>
                <strong>Live official lookup</strong>
                <span>Cloud Run can return official election data where supported by the backend route.</span>
              </article>
            </div>

            <form id="planner-form" novalidate>
              <div class="grid two-up">
                <label>
                  <span>Name</span>
                  <input name="name" type="text" maxlength="40" placeholder="Harsh" />
                </label>

                <label>
                  <span>City, district, or constituency</span>
                  <input
                    name="location"
                    type="text"
                    maxlength="80"
                    placeholder="New Delhi, Chandni Chowk"
                  />
                </label>
              </div>

              <label>
                <span>Full address for live official lookup (optional)</span>
                <input
                  name="address"
                  type="text"
                  maxlength="160"
                  placeholder="Street, city, state or region, postal code"
                />
                <small>Useful for Google Civic Information API lookups when supported by the deployment and the address context.</small>
              </label>

              <label>
                <span>Main election question or task</span>
                <textarea
                  name="goal"
                  rows="3"
                  maxlength="280"
                  placeholder="I want to understand how to verify my voter details and be ready before polling day."
                  required
                ></textarea>
              </label>

              <div class="grid three-up">
                <label>
                  <span>Voter persona</span>
                  <select name="persona">
                    <option value="first_time" selected>First-time voter</option>
                    <option value="worker">Busy working voter</option>
                    <option value="senior">Senior citizen or caregiver</option>
                  </select>
                </label>

                <label>
                  <span>Important date</span>
                  <input name="deadline" type="datetime-local" />
                </label>

                <label>
                  <span>Time available today (hours)</span>
                  <input name="hoursAvailable" type="number" min="0.5" max="18" step="0.5" value="2" />
                </label>
              </div>

              <div class="grid three-up">
                <label>
                  <span class="range-label-row">
                    <span>Confidence</span>
                    <output for="confidence-range" id="confidence-value">3</output>
                  </span>
                  <input id="confidence-range" name="confidence" type="range" min="1" max="5" value="3" />
                  <small>1 = very unsure, 5 = fully clear</small>
                </label>

                <label>
                  <span class="range-label-row">
                    <span>Confusion</span>
                    <output for="confusion-range" id="confusion-value">3</output>
                  </span>
                  <input id="confusion-range" name="confusion" type="range" min="1" max="5" value="3" />
                  <small>1 = clear, 5 = overwhelmed by the process</small>
                </label>

                <label>
                  <span>Support style</span>
                  <select name="supportLevel">
                    <option value="balanced" selected>Balanced guidance</option>
                    <option value="guided">Need step-by-step support</option>
                    <option value="quick">Just give the fastest route</option>
                  </select>
                </label>
              </div>

              <fieldset class="needs">
                <legend>What would help most?</legend>
                <div class="check-grid">
                  <label><input type="checkbox" name="needs" value="registration" /> Registration help</label>
                  <label><input type="checkbox" name="needs" value="documents" /> Required documents</label>
                  <label><input type="checkbox" name="needs" value="polling" /> Polling location</label>
                  <label><input type="checkbox" name="needs" value="transport" /> Travel or transport</label>
                  <label><input type="checkbox" name="needs" value="accessibility" /> Accessibility support</label>
                  <label><input type="checkbox" name="needs" value="share" /> Share with family or volunteer</label>
                </div>
              </fieldset>

              <div class="grid two-up">
                <label>
                  <span>Helper email (optional)</span>
                  <input name="helperEmail" type="email" maxlength="120" placeholder="family.member@example.com" />
                </label>

                <label>
                  <span>Gemini API key (optional)</span>
                  <input name="apiKey" type="password" autocomplete="off" placeholder="Used only in this browser session" />
                </label>
              </div>

              <p class="form-footnote">
                Cloud Run note: when <code>GOOGLE_CIVIC_API_KEY</code> is configured on the backend, the assistant can fetch live civic data from the server routes.
              </p>

              <div class="button-row">
                <button type="submit" class="primary-btn">Generate guidance</button>
                <button type="button" class="ghost-btn" id="demo-button">Load demo</button>
              </div>
            </form>
          </section>

          <section class="panel result-panel" aria-labelledby="result-title">
            <div class="panel-head">
              <h2 id="result-title">Guidance output</h2>
              <p>The assistant explains the mode it chose, the rationale, the checklist, and the most relevant Google-supported actions.</p>
            </div>

            <div id="status" class="status" aria-live="polite">Waiting for your context.</div>
            <section id="result" class="result" aria-live="polite">
              <article class="empty-card">
                <p class="mini-kicker">Ready when you are</p>
                <h3>No voter guidance generated yet</h3>
                <p class="empty-state">Use the form to describe the voter situation, then the assistant will pick a mode and show the next practical steps.</p>
              </article>
            </section>
          </section>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="page-container">
        <div class="grid grid-2">
          <section class="panel advanced-panel">
            <div class="panel-head">
              <h2>Learning Lab</h2>
              <p>Quick education tracks based on the same election themes covered across the routed portal.</p>
            </div>
            <div id="learning-modules" class="module-grid"></div>
          </section>

          <section class="panel advanced-panel">
            <div class="panel-head">
              <h2>Action Walkthrough</h2>
              <p>Use this route as the practical bridge between reading and doing.</p>
            </div>
            <div id="walkthrough-grid" class="walkthrough-grid"></div>
            <div class="assistant-resource-list" id="assistant-resource-list"></div>
          </section>
        </div>
      </div>
    </section>
  `;
}

function renderEciMapPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">ECI Map</span>
          <h2 class="section-title">Election office and booth planning map</h2>
          <p class="section-subtitle">This route mirrors the reference app's map-and-finder experience while keeping the links grounded in official sources.</p>
        </div>

        <div class="card map-preview-card">
          <div class="map-preview-head">
            <div>
              <p class="mini-kicker">Live map preview</p>
              <h3 id="map-preview-title">Election Commission of India</h3>
              <p id="map-preview-copy">Nirvachan Sadan, Ashoka Road, New Delhi</p>
            </div>
            <a id="map-preview-link" class="primary-btn route-btn" href="https://www.google.com/maps/search/Nirvachan+Sadan+Election+Commission+of+India+New+Delhi" target="_blank" rel="noreferrer noopener">Open in Google Maps</a>
          </div>
          <iframe
            id="eci-map-frame"
            class="map-frame"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=Nirvachan%20Sadan%20Election%20Commission%20of%20India%20New%20Delhi&output=embed"
            title="Election map preview"
          ></iframe>
        </div>

        <div class="grid grid-3 location-grid">
          ${eciLocations.map((location) => `
            <article class="card info-card location-card">
              <div class="location-top">
                <span class="portal-link-emoji">${location.icon}</span>
                <span class="location-tag">${escapeHtml(location.tag)}</span>
              </div>
              <h3>${escapeHtml(location.name)}</h3>
              <p>${escapeHtml(location.summary)}</p>
              <small>${escapeHtml(location.address)}</small>
              <div class="button-row compact-row">
                <button type="button" class="ghost-btn map-focus-btn" data-query="${escapeHtml(location.mapQuery)}" data-name="${escapeHtml(location.name)}" data-address="${escapeHtml(location.address)}">Preview</button>
                <a class="primary-btn route-btn" href="https://www.google.com/maps/search/${encodeURIComponent(location.mapQuery)}" target="_blank" rel="noreferrer noopener">Open</a>
              </div>
            </article>
          `).join("")}
        </div>

        <div class="card finder-card">
          <div class="section-header inline-header">
            <span class="section-badge">Booth finder</span>
            <h2 class="section-title small-title">Plan your polling route</h2>
            <p class="section-subtitle">Search by PIN code, area, or constituency, then jump to Google Maps and the official electoral search.</p>
          </div>
          <div class="booth-finder-form">
            <input id="finder-pin" type="text" maxlength="6" placeholder="PIN code" />
            <input id="finder-area" type="text" placeholder="Area or locality" />
            <input id="finder-constituency" type="text" placeholder="Constituency (optional)" />
            <button type="button" class="primary-btn" id="finder-search-btn">Find booth</button>
            <button type="button" class="ghost-btn" id="finder-nearby-btn">Use my location</button>
          </div>
          <div id="finder-result"></div>
        </div>

        <div class="helpline-banner">
          <div>
            <p class="mini-kicker">National support</p>
            <h3>1950 Voter Helpline</h3>
            <p>Use the toll-free helpline if you need official election assistance or clarification.</p>
          </div>
          <a href="tel:1950" class="primary-btn route-btn">Call 1950</a>
        </div>
      </div>
    </section>
  `;
}

function renderQuizPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">Quiz Center</span>
          <h2 class="section-title">Awareness quiz and readiness score</h2>
          <p class="section-subtitle">This route now combines the reference repo's awareness content with your practical readiness evaluator.</p>
        </div>

        <div class="grid grid-2">
          <section class="panel advanced-panel">
            <div class="panel-head">
              <h2>Election awareness quiz</h2>
              <p>Fifteen questions drawn from the reference repository's topic coverage.</p>
            </div>
            <form id="awareness-form" class="stack-form" novalidate>
              ${quizQuestions.map((question, index) => `
                <fieldset class="quiz-card">
                  <legend>${index + 1}. ${escapeHtml(question.q)}</legend>
                  <div class="quiz-options">
                    ${question.options.map((option, optionIndex) => `
                      <label class="quiz-option">
                        <input type="radio" name="awareness-${index}" value="${optionIndex}" />
                        <span>${escapeHtml(option)}</span>
                      </label>
                    `).join("")}
                  </div>
                </fieldset>
              `).join("")}
              <div class="button-row">
                <button type="submit" class="primary-btn">Score awareness quiz</button>
              </div>
            </form>
            <div id="awareness-result" class="readiness-result" aria-live="polite"></div>
          </section>

          <section class="panel advanced-panel">
            <div class="panel-head">
              <h2>Voter readiness quiz</h2>
              <p>Measure whether you are actually ready to act, not just aware of the concepts.</p>
            </div>
            <form id="readiness-form" class="readiness-form" novalidate></form>
            <div id="readiness-result" class="readiness-result" aria-live="polite"></div>
          </section>
        </div>
      </div>
    </section>
  `;
}

function renderTranslatePage() {
  return `
    <section class="page-section">
      <div class="page-container narrow">
        <div class="section-header">
          <span class="section-badge">Translate</span>
          <h2 class="section-title">Multi-language election education support</h2>
          <p class="section-subtitle">The reference portal highlighted translation heavily, so this route makes the Google Translate widget and multilingual practice prompts easier to use.</p>
        </div>

        <div class="card translate-helper">
          <h3>Open the Google Translate widget</h3>
          <p>The site-level Google Translate element is already loaded into this app. Use the button below or the globe button in the top navigation to show it.</p>
          <div class="button-row">
            <button type="button" class="primary-btn" id="show-translate-widget">Show translator</button>
            <button type="button" class="ghost-btn" id="hide-translate-widget">Hide translator</button>
          </div>
        </div>

        <div class="grid grid-3 glossary-grid">
          ${translateSamples.map((sample, index) => `
            <article class="card info-card">
              <p class="mini-kicker">Sample ${index + 1}</p>
              <h3>${escapeHtml(sample.title)}</h3>
              <p>${escapeHtml(sample.text)}</p>
              <div class="button-row compact-row">
                <button type="button" class="ghost-btn speak-sample-btn" data-text="${escapeHtml(sample.text)}">Read aloud</button>
                <a href="${buildGoogleSearchUrl(sample.text)}" target="_blank" rel="noreferrer noopener" class="primary-btn route-btn">Search context</a>
              </div>
            </article>
          `).join("")}
        </div>

        <div class="card info-card">
          <h3>Suggested languages</h3>
          <p>Use the translator for English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Malayalam, Punjabi, Urdu, and Odia.</p>
        </div>
      </div>
    </section>
  `;
}

function renderProfilePage() {
  const auth = getAuthSnapshot();
  const firebase = getFirebaseState();

  if (!firebase.configured) {
    return `
      <section class="page-section">
        <div class="page-container narrow">
          <div class="card centered-card">
            <p class="section-badge">Firebase</p>
            <h1 class="section-title">Finish Firebase setup</h1>
            <p class="section-subtitle">
              Fill in <code>firebase.init.js</code> with your Firebase project's public config, then this page will show profile and saved-plan data.
            </p>
            <div class="button-row centered-row">
              <button type="button" class="primary-btn" id="profile-setup-btn">Open auth details</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (!auth.currentUser) {
    return `
      <section class="page-section">
        <div class="page-container narrow">
          <div class="card centered-card">
            <p class="section-badge">Profile</p>
            <h1 class="section-title">Sign in to unlock your profile</h1>
            <p class="section-subtitle">
              Firebase Authentication is configured. Sign in with Google or email/password to save voter plans and view them here.
            </p>
            <div class="button-row centered-row">
              <button type="button" class="primary-btn" id="profile-signin-btn">Sign In</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  const user = auth.currentUser;
  const name = escapeHtml(user.displayName || user.email || "Signed in user");
  const initial = name.slice(0, 1).toUpperCase();

  return `
    <section class="page-section">
      <div class="page-container narrow">
        <div class="section-header">
          <span class="section-badge">Profile</span>
          <h2 class="section-title">Firebase user profile</h2>
          <p class="section-subtitle">Your Firebase auth state and the election plans you saved from the assistant route.</p>
        </div>

        <div class="grid grid-2">
          <article class="card info-card profile-card">
            <div class="profile-top">
              <span class="profile-avatar">${initial}</span>
              <div>
                <h3>${name}</h3>
                <p>${escapeHtml(user.email || "No email available")}</p>
              </div>
            </div>
            <div class="profile-meta">
              <p><strong>UID:</strong> <code>${escapeHtml(user.uid)}</code></p>
              <p><strong>Provider:</strong> ${escapeHtml(user.providerData?.[0]?.providerId || "firebase")}</p>
              <p><strong>Project:</strong> ${escapeHtml(firebase.projectId || "Configured")}</p>
            </div>
          </article>

          <article class="card info-card">
            <h3>Firebase capabilities enabled</h3>
            <ul>
              <li>Google popup authentication</li>
              <li>Email and password authentication</li>
              <li>Protected plan saving to Firestore</li>
              <li>Firebase Hosting ready deployment files</li>
            </ul>
          </article>
        </div>

        <section class="panel advanced-panel">
          <div class="panel-head">
            <h2>Saved voter plans</h2>
            <p>Your latest saved outputs from the AI assistant route appear here.</p>
          </div>
          <div id="saved-plans-status" class="status">Loading saved plans...</div>
          <div id="saved-plans-grid" class="result"></div>
        </section>
      </div>
    </section>
  `;
}

function renderHowToVotePage() {
  return renderStepsPage(
    "Guide",
    "How to vote in India",
    "A route-focused version of the reference guide, split out so the voting journey lives on its own page.",
    votingSteps,
    "#/evm-demo",
    "Try EVM Demo"
  );
}

function renderRegistrationPage() {
  return `
    ${renderStepsPage(
      "Register",
      "Voter registration guide",
      "A full page for voter registration, corrections, and early verification steps.",
      registrationSteps,
      "#/official-links",
      "Open official links"
    )}
    <section class="page-section">
      <div class="page-container">
        <div class="grid grid-4">
          ${officialLinks.slice(0, 4).map((link) => renderOfficialLinkCard(link)).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderFirstTimeVoterPage() {
  return `
    <section class="page-section">
      <div class="page-container narrow">
        <div class="section-header">
          <span class="section-badge">First vote</span>
          <h2 class="section-title">First-time voter roadmap</h2>
          <p class="section-subtitle">A dedicated page for the "I just turned 18, now what?" journey.</p>
        </div>
        <div class="timeline">
          ${firstTimeVoterSteps.map((step, index) => `
            <article class="timeline-step">
              <div class="timeline-dot">${step.icon}</div>
              <div class="card info-card">
                <p class="mini-kicker">Step ${index + 1}</p>
                <h3>${escapeHtml(step.title)}</h3>
                <p>${escapeHtml(step.desc)}</p>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderMythsPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">Myths vs Facts</span>
          <h2 class="section-title">Busting common election misconceptions</h2>
          <p class="section-subtitle">Another reference-repo feature is now split into its own route so it reads like a focused fact-checking resource.</p>
        </div>
        <div class="grid grid-2">
          ${mythsAndFacts.map((item) => `
            <article class="card myth-fact-card">
              <p class="mini-kicker">Myth</p>
              <h3>${escapeHtml(item.myth)}</h3>
              <div class="fact-box">
                <strong>Fact</strong>
                <p>${escapeHtml(item.fact)}</p>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderStatesPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">States & UTs</span>
          <h2 class="section-title">Browse legislative election context across India</h2>
          <p class="section-subtitle">Search and filter the state and union territory table pulled over from the reference project structure.</p>
        </div>
        <div class="card">
          <div class="states-toolbar">
            <input id="state-search" type="text" placeholder="Search state or capital" />
            <div id="region-filters" class="chip-row">
              ${["All", "North", "South", "East", "West", "North East", "Central"].map((region) => `
                <button type="button" class="chip${region === "All" ? " active" : ""}" data-region="${escapeHtml(region)}">${escapeHtml(region)}</button>
              `).join("")}
            </div>
          </div>
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Capital</th>
                  <th>Type</th>
                  <th>Vidhan Sabha</th>
                  <th>Lok Sabha</th>
                  <th>Rajya Sabha</th>
                  <th>Region</th>
                </tr>
              </thead>
              <tbody id="states-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderParliamentPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">Parliament</span>
          <h2 class="section-title">Understanding Lok Sabha and Rajya Sabha</h2>
          <p class="section-subtitle">A routed explainer for the two houses of Parliament and how they connect to the election system.</p>
        </div>
        <div class="grid grid-2">
          ${renderInstitutionCard(parliamentInfo.lokSabha)}
          ${renderInstitutionCard(parliamentInfo.rajyaSabha)}
        </div>
      </div>
    </section>
  `;
}

function renderPresidentPage() {
  return `
    <section class="page-section">
      <div class="page-container narrow">
        <div class="section-header">
          <span class="section-badge">President</span>
          <h2 class="section-title">President of India</h2>
          <p class="section-subtitle">Role, election method, and key constitutional powers.</p>
        </div>
        <div class="card info-card">
          <h3>Role and importance</h3>
          <p>${escapeHtml(presidentInfo.role)}</p>
        </div>
        <div class="grid grid-2">
          <article class="card info-card">
            <h3>Election process</h3>
            <ul>${presidentInfo.election.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
          </article>
          <article class="card info-card">
            <h3>Key powers</h3>
            <ul>${presidentInfo.powers.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
          </article>
        </div>
      </div>
    </section>
  `;
}

function renderUpdatesPage() {
  return `
    <section class="page-section">
      <div class="page-container narrow">
        <div class="section-header">
          <span class="section-badge">Updates</span>
          <h2 class="section-title">Election awareness updates</h2>
          <p class="section-subtitle">Campaigns, revisions, digital services, and accessibility notes gathered into a dedicated route.</p>
        </div>
        <div class="stack-list">
          ${updatesData.map((update) => `
            <article class="card info-card">
              <div class="update-top">
                <span class="location-tag">${escapeHtml(update.type)}</span>
                <small>${escapeHtml(formatDate(update.date))}</small>
              </div>
              <h3>${escapeHtml(update.title)}</h3>
              <p>${escapeHtml(update.desc)}</p>
            </article>
          `).join("")}
        </div>

        <div class="section-header top-gap">
          <span class="section-badge">Key dates</span>
          <h2 class="section-title small-title">Election schedule references</h2>
          <p class="section-subtitle">Important election-cycle timelines carried over into a separate schedule block.</p>
        </div>
        <div class="grid grid-2">
          ${electionDates.map((entry) => `
            <article class="card info-card">
              <div class="update-top">
                <span class="location-tag">${escapeHtml(entry.type)}</span>
                <small>${escapeHtml(entry.schedule)}</small>
              </div>
              <h3>${escapeHtml(entry.title)}</h3>
              <p>${escapeHtml(entry.desc)}</p>
              <small>${escapeHtml(formatDate(entry.date))}</small>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderOfficialLinksPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">Citizen Corner</span>
          <h2 class="section-title">Official government election links</h2>
          <p class="section-subtitle">A standalone route for trusted portals, apps, and official election resources.</p>
        </div>
        <div class="grid grid-4">
          ${officialLinks.map((link) => renderOfficialLinkCard(link)).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderBoothFinderPage() {
  return `
    <section class="page-section">
      <div class="page-container narrow">
        <div class="section-header">
          <span class="section-badge">Booth Finder</span>
          <h2 class="section-title">Find your polling route</h2>
          <p class="section-subtitle">Search manually, then verify on official electoral search tools.</p>
        </div>
        <div class="card finder-card">
          <div class="booth-finder-form">
            <input id="booth-pin" type="text" maxlength="6" placeholder="PIN code" />
            <input id="booth-area" type="text" placeholder="Area or locality" />
            <input id="booth-constituency" type="text" placeholder="Constituency" />
            <button type="button" class="primary-btn" id="booth-search-btn">Find booth</button>
          </div>
          <div id="booth-result"></div>
          <iframe
            id="booth-map"
            class="map-frame compact-map"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=Election%20Commission%20of%20India%20New%20Delhi&output=embed"
            title="Polling booth finder map"
          ></iframe>
        </div>
      </div>
    </section>
  `;
}

function renderEvmDemoPage() {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">EVM Demo</span>
          <h2 class="section-title">EVM and VVPAT simulation</h2>
          <p class="section-subtitle">A dedicated learning page for the vote-recording and confirmation flow.</p>
        </div>
        <div class="evm-container">
          <p id="evm-instruction" class="section-subtitle">Press the vote button next to a candidate to simulate casting a vote.</p>
          <div class="evm-machine">
            <div class="evm-header">Electronic Voting Machine - Demo</div>
            <div class="evm-body">
              <div class="evm-ballot">
                ${evmCandidates.map((candidate, index) => `
                  <div class="evm-candidate">
                    <div class="evm-candidate-info">
                      <div class="evm-candidate-symbol">${candidate.symbol}</div>
                      <div>
                        <strong>${escapeHtml(candidate.name)}</strong>
                        <small>${escapeHtml(candidate.party)}</small>
                      </div>
                    </div>
                    <button type="button" class="evm-vote-btn" data-index="${index}">●</button>
                  </div>
                `).join("")}
              </div>
              <div class="evm-vvpat" id="vvpat-area">
                <p class="mini-kicker">VVPAT preview</p>
                <p class="empty-state">No slip generated yet.</p>
              </div>
            </div>
          </div>
          <div class="button-row centered-row">
            <button type="button" class="ghost-btn" id="evm-reset-btn" hidden>Reset demo</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderStepsPage(badge, title, subtitle, steps, ctaHref, ctaLabel) {
  return `
    <section class="page-section">
      <div class="page-container">
        <div class="section-header">
          <span class="section-badge">${escapeHtml(badge)}</span>
          <h2 class="section-title">${escapeHtml(title)}</h2>
          <p class="section-subtitle">${escapeHtml(subtitle)}</p>
        </div>
        <div class="grid grid-3">
          ${steps.map((step, index) => `
            <article class="card step-card">
              <div class="step-number">${index + 1}</div>
              <div class="step-icon">${step.icon}</div>
              <h3>${escapeHtml(step.title)}</h3>
              <p>${escapeHtml(step.desc)}</p>
              ${step.link ? `<a class="route-inline-link" href="${step.link}" target="_blank" rel="noreferrer noopener">Open official source</a>` : ""}
            </article>
          `).join("")}
        </div>
        <div class="button-row centered-row">
          <a href="${ctaHref}" class="primary-btn route-btn">${escapeHtml(ctaLabel)}</a>
        </div>
      </div>
    </section>
  `;
}

function renderInstitutionCard(info) {
  return `
    <article class="card info-card">
      <h3>${escapeHtml(info.title)}</h3>
      <div class="meta-pills">
        <span class="pill">${escapeHtml(String(info.seats))} seats</span>
        <span class="pill">${escapeHtml(info.term)}</span>
        <span class="pill">Min age ${escapeHtml(String(info.minAge))}</span>
      </div>
      <p><strong>Presiding role:</strong> ${escapeHtml(info.head)}</p>
      <ul>${info.facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("")}</ul>
    </article>
  `;
}

function renderOfficialLinkCard(link) {
  return `
    <a class="portal-link-card official-link-card" href="${link.url}" target="_blank" rel="noreferrer noopener">
      <span class="portal-link-emoji">${link.icon}</span>
      <h3>${escapeHtml(link.name)}</h3>
      <p>${escapeHtml(link.desc)}</p>
    </a>
  `;
}

function initAssistantPage(context) {
  const form = document.querySelector("#planner-form");
  const demoButton = document.querySelector("#demo-button");
  const resultNode = document.querySelector("#result");
  const statusNode = document.querySelector("#status");
  const modulesNode = document.querySelector("#learning-modules");
  const walkthroughNode = document.querySelector("#walkthrough-grid");
  const resourceListNode = document.querySelector("#assistant-resource-list");
  const confidenceInput = form.elements.confidence;
  const confusionInput = form.elements.confusion;
  const confidenceValue = document.querySelector("#confidence-value");
  const confusionValue = document.querySelector("#confusion-value");

  renderLearningModules(modulesNode);
  renderWalkthrough(walkthroughNode);
  renderAssistantResources(resourceListNode);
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
    clearResult(resultNode);
    statusNode.classList.remove("error");
    statusNode.textContent = "Building your voter guidance plan...";

    try {
      const profile = readFormProfile(form);
      const result = buildAssistantResult(profile);
      renderAssistantResult(resultNode, result);
      appendSavePlanCard(resultNode, profile, result, statusNode);

      const googleServicesConfig = await context.googleServicesConfigPromise;
      await appendGoogleCivicSection(resultNode, profile, googleServicesConfig);

      const apiKey = form.elements.apiKey.value.trim();
      if (apiKey) {
        statusNode.textContent = "Core guidance ready. Asking Gemini for a short civic coaching layer...";
        const coaching = await generateGeminiCoaching(result.profile, result, apiKey);
        appendGeminiCard(resultNode, coaching);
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
}

function initEciMapPage() {
  const mapFrame = document.querySelector("#eci-map-frame");
  const mapPreviewTitle = document.querySelector("#map-preview-title");
  const mapPreviewCopy = document.querySelector("#map-preview-copy");
  const mapPreviewLink = document.querySelector("#map-preview-link");
  const finderResult = document.querySelector("#finder-result");

  for (const button of document.querySelectorAll(".map-focus-btn")) {
    button.addEventListener("click", () => {
      const query = button.dataset.query;
      const name = button.dataset.name;
      const address = button.dataset.address;
      mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
      mapPreviewTitle.textContent = name;
      mapPreviewCopy.textContent = address;
      mapPreviewLink.href = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
    });
  }

  document.querySelector("#finder-search-btn")?.addEventListener("click", () => {
    const pin = document.querySelector("#finder-pin")?.value.trim();
    const area = document.querySelector("#finder-area")?.value.trim();
    const constituency = document.querySelector("#finder-constituency")?.value.trim();

    if (!pin && !area && !constituency) {
      finderResult.innerHTML = `<p class="lookup-warning">Enter at least one field so the booth finder can build a useful map search.</p>`;
      return;
    }

    const query = [area, constituency, pin, "polling booth", "India"].filter(Boolean).join(", ");
    const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
    mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;

    finderResult.innerHTML = `
      <article class="card info-card">
        <h3>Search prepared</h3>
        <p>Open Google Maps for <strong>${escapeHtml(query)}</strong> and cross-check with the official Electoral Search portal for your exact booth allocation.</p>
        <div class="button-row compact-row">
          <a href="${mapsUrl}" target="_blank" rel="noreferrer noopener" class="primary-btn route-btn">Open Google Maps</a>
          <a href="https://electoralsearch.eci.gov.in/" target="_blank" rel="noreferrer noopener" class="ghost-btn route-btn">Open Electoral Search</a>
        </div>
      </article>
    `;
  });

  document.querySelector("#finder-nearby-btn")?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      finderResult.innerHTML = `<p class="lookup-warning">Geolocation is not available in this browser.</p>`;
      return;
    }

    finderResult.innerHTML = `<p class="summary-copy">Detecting your location...</p>`;
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      const mapsUrl = `https://www.google.com/maps/search/polling+booth+near+me/@${latitude},${longitude},14z`;
      mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(`${latitude},${longitude}`)}&z=14&output=embed`;
      finderResult.innerHTML = `
        <article class="card info-card">
          <h3>Location detected</h3>
          <p>Coordinates found near ${latitude.toFixed(4)}, ${longitude.toFixed(4)}. Use Google Maps and then verify the exact booth with Electoral Search.</p>
          <div class="button-row compact-row">
            <a href="${mapsUrl}" target="_blank" rel="noreferrer noopener" class="primary-btn route-btn">Find booths near me</a>
            <a href="https://electoralsearch.eci.gov.in/" target="_blank" rel="noreferrer noopener" class="ghost-btn route-btn">Verify officially</a>
          </div>
        </article>
      `;
    }, () => {
      finderResult.innerHTML = `<p class="lookup-warning">Location access was denied. Use the manual search fields instead.</p>`;
    });
  });
}

function initQuizPage() {
  const awarenessForm = document.querySelector("#awareness-form");
  const awarenessResult = document.querySelector("#awareness-result");
  const readinessForm = document.querySelector("#readiness-form");
  const readinessResultNode = document.querySelector("#readiness-result");

  renderReadinessForm(readinessForm);

  awarenessForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(awarenessForm);
    let score = 0;
    const missed = [];

    for (const [index, question] of quizQuestions.entries()) {
      const rawValue = formData.get(`awareness-${index}`);
      if (rawValue === null) {
        awarenessResult.innerHTML = `<p class="lookup-warning">Please answer every awareness question before scoring.</p>`;
        return;
      }

      const answerIndex = Number(rawValue);
      if (answerIndex === question.answer) {
        score += 1;
      } else {
        missed.push(`<li><strong>${escapeHtml(question.q)}</strong><br />${escapeHtml(question.explanation)}</li>`);
      }
    }

    const percentage = Math.round((score / quizQuestions.length) * 100);
    awarenessResult.innerHTML = `
      <article class="quiz-result-card">
        <div class="mode-row">
          <span class="pill">${score}/${quizQuestions.length} correct</span>
          <span class="pill">${percentage}% score</span>
        </div>
        <h3>Your awareness score</h3>
        <p class="summary-copy">${percentage >= 80 ? "Strong election awareness. You understand most of the core concepts." : "A good start. Review the explanations below to close the gaps."}</p>
        ${missed.length ? `<div class="quiz-next-steps"><h4>Review these concepts</h4><ol>${missed.join("")}</ol></div>` : ""}
      </article>
    `;
  });

  readinessForm.addEventListener("submit", (event) => {
    event.preventDefault();

    try {
      const answers = Object.fromEntries(new FormData(readinessForm).entries());
      const result = evaluateReadiness(answers);
      renderReadinessResult(readinessResultNode, result);
    } catch (error) {
      readinessResultNode.innerHTML = `<p class="lookup-warning">${escapeHtml(error.message)}</p>`;
    }
  });
}

function initTranslatePage(context) {
  context.translateWidget.removeAttribute("hidden");
  document.querySelector("#translate-site-btn").textContent = "✕";

  document.querySelector("#show-translate-widget")?.addEventListener("click", () => {
    context.translateWidget.removeAttribute("hidden");
    document.querySelector("#translate-site-btn").textContent = "✕";
  });

  document.querySelector("#hide-translate-widget")?.addEventListener("click", () => {
    context.translateWidget.setAttribute("hidden", "");
    document.querySelector("#translate-site-btn").textContent = "🌐";
  });

  for (const button of document.querySelectorAll(".speak-sample-btn")) {
    button.addEventListener("click", () => speakText(button.dataset.text));
  }
}

async function initProfilePage() {
  document.querySelector("#profile-signin-btn")?.addEventListener("click", () => openAuthModal(""));
  document.querySelector("#profile-setup-btn")?.addEventListener("click", () => openAuthModal("Fill in firebase.init.js with your Firebase public config before using auth."));

  const auth = getAuthSnapshot();
  if (!auth.currentUser) {
    return;
  }

  const statusNode = document.querySelector("#saved-plans-status");
  const gridNode = document.querySelector("#saved-plans-grid");

  try {
    const plans = await loadSavedPlans();
    statusNode.textContent = plans.length ? "Saved plans loaded." : "No saved plans yet. Generate one from the AI assistant and save it here.";
    gridNode.innerHTML = plans.length
      ? plans.map((plan) => `
          <article class="list-card">
            <div class="mode-row">
              <span class="pill">${escapeHtml(plan.mode)}</span>
              <span class="pill">${escapeHtml(plan.createdAt)}</span>
            </div>
            <h3>${escapeHtml(plan.headline)}</h3>
            <p class="summary-copy">${escapeHtml(plan.summary)}</p>
            <p class="lookup-item"><strong>Location:</strong> ${escapeHtml(plan.location || "Not provided")}</p>
            <p class="lookup-item"><strong>Persona:</strong> ${escapeHtml(plan.persona || "Not provided")}</p>
            ${plan.checklist.length ? `<div class="quiz-next-steps"><h4>Checklist</h4><ol>${plan.checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol></div>` : ""}
          </article>
        `).join("")
      : `<article class="empty-card"><h3>No saved plans</h3><p class="empty-state">Create a guidance result in the AI Assistant route, then use the save button.</p></article>`;
  } catch (error) {
    statusNode.classList.add("error");
    statusNode.textContent = error?.message || "Unable to load saved plans right now.";
    gridNode.innerHTML = "";
  }
}

function initStatesPage() {
  let activeRegion = "All";
  let searchTerm = "";

  const searchInput = document.querySelector("#state-search");
  const tbody = document.querySelector("#states-tbody");
  const chips = document.querySelector("#region-filters");

  function render() {
    const filtered = statesData.filter((state) => {
      const matchesRegion = activeRegion === "All" || state.region === activeRegion;
      const haystack = `${state.name} ${state.capital}`.toLowerCase();
      const matchesSearch = !searchTerm || haystack.includes(searchTerm.toLowerCase());
      return matchesRegion && matchesSearch;
    });

    tbody.innerHTML = filtered.length
      ? filtered.map((state) => `
          <tr>
            <td>${escapeHtml(state.name)}</td>
            <td>${escapeHtml(state.capital)}</td>
            <td><span class="pill">${escapeHtml(state.type)}</span></td>
            <td>${state.vidhanSabha || "—"}</td>
            <td>${state.lokSabha}</td>
            <td>${state.rajyaSabha || "—"}</td>
            <td>${escapeHtml(state.region)}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="7">No matching state or union territory found.</td></tr>`;
  }

  searchInput.addEventListener("input", (event) => {
    searchTerm = event.target.value;
    render();
  });

  chips.addEventListener("click", (event) => {
    const button = event.target.closest(".chip");
    if (!button) {
      return;
    }

    activeRegion = button.dataset.region;
    for (const chip of chips.querySelectorAll(".chip")) {
      chip.classList.toggle("active", chip === button);
    }
    render();
  });

  render();
}

function initBoothFinderPage() {
  document.querySelector("#booth-search-btn")?.addEventListener("click", () => {
    const pin = document.querySelector("#booth-pin")?.value.trim();
    const area = document.querySelector("#booth-area")?.value.trim();
    const constituency = document.querySelector("#booth-constituency")?.value.trim();
    const resultNode = document.querySelector("#booth-result");
    const mapNode = document.querySelector("#booth-map");

    if (!pin && !area && !constituency) {
      resultNode.innerHTML = `<p class="lookup-warning">Enter at least one field before searching.</p>`;
      return;
    }

    const query = [area, constituency, pin, "polling booth", "India"].filter(Boolean).join(", ");
    mapNode.src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
    resultNode.innerHTML = `
      <article class="card info-card">
        <h3>Search prepared</h3>
        <p>Map preview updated for <strong>${escapeHtml(query)}</strong>. Use the official Electoral Search portal to confirm the exact booth assignment.</p>
        <div class="button-row compact-row">
          <a href="https://www.google.com/maps/search/${encodeURIComponent(query)}" target="_blank" rel="noreferrer noopener" class="primary-btn route-btn">Open Google Maps</a>
          <a href="https://electoralsearch.eci.gov.in/" target="_blank" rel="noreferrer noopener" class="ghost-btn route-btn">Open Electoral Search</a>
        </div>
      </article>
    `;
  });
}

function initEvmDemoPage() {
  const instruction = document.querySelector("#evm-instruction");
  const vvpatArea = document.querySelector("#vvpat-area");
  const resetButton = document.querySelector("#evm-reset-btn");
  let hasVoted = false;

  for (const button of document.querySelectorAll(".evm-vote-btn")) {
    button.addEventListener("click", () => {
      if (hasVoted) {
        return;
      }

      hasVoted = true;
      const candidate = evmCandidates[Number(button.dataset.index)];
      button.classList.add("voted");
      button.textContent = "✓";
      resetButton.hidden = false;
      instruction.textContent = `Vote recorded for ${candidate.name}. Please verify the VVPAT-style preview.`;
      vvpatArea.innerHTML = `
        <p class="mini-kicker">VVPAT preview</p>
        <div class="vvpat-slip">
          <strong>${escapeHtml(candidate.name)}</strong>
          <span>${escapeHtml(candidate.party)}</span>
          <small>${escapeHtml(candidate.symbol)} shown for education only</small>
        </div>
      `;
      playConfirmationBeep();
    });
  }

  resetButton.addEventListener("click", () => {
    hasVoted = false;
    instruction.textContent = "Press the vote button next to a candidate to simulate casting a vote.";
    vvpatArea.innerHTML = `<p class="mini-kicker">VVPAT preview</p><p class="empty-state">No slip generated yet.</p>`;
    for (const button of document.querySelectorAll(".evm-vote-btn")) {
      button.classList.remove("voted");
      button.textContent = "●";
    }
    resetButton.hidden = true;
  });
}

function renderLearningModules(node) {
  node.innerHTML = learningModules.map((module) => `
    <article class="module-card">
      <div class="module-top">
        <span class="module-badge">${escapeHtml(module.badge)}</span>
        <h3 class="module-title">${escapeHtml(module.title)}</h3>
      </div>
      <p class="module-summary">${escapeHtml(module.summary)}</p>
      <ul class="module-list">${module.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>
      <a class="module-link action-link" target="_blank" rel="noreferrer noopener" href="${buildGoogleSearchUrl(module.searchQuery)}">Open official search</a>
    </article>
  `).join("");
}

function renderWalkthrough(node) {
  node.innerHTML = walkthroughSteps.map((step) => `
    <article class="walkthrough-card">
      <h3>${escapeHtml(step.title)}</h3>
      <p>${escapeHtml(step.body)}</p>
    </article>
  `).join("");
}

function renderAssistantResources(node) {
  node.innerHTML = `
    <div class="card info-card">
      <h3>Official next-stop resources</h3>
      <ul>
        ${officialLinks.slice(0, 4).map((link) => `<li><a href="${link.url}" target="_blank" rel="noreferrer noopener">${escapeHtml(link.name)}</a> - ${escapeHtml(link.desc)}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderReadinessForm(node) {
  node.innerHTML = `
    <div class="quiz-grid">
      ${readinessQuestions.map((question) => `
        <fieldset class="quiz-card">
          <legend>${escapeHtml(question.prompt)}</legend>
          <div class="quiz-options">
            ${question.options.map((option) => `
              <label class="quiz-option">
                <input type="radio" name="${escapeHtml(question.id)}" value="${escapeHtml(option.value)}" />
                <span>${escapeHtml(option.label)}</span>
              </label>
            `).join("")}
          </div>
        </fieldset>
      `).join("")}
    </div>
    <div class="button-row">
      <button type="submit" class="primary-btn">Score readiness</button>
    </div>
  `;
}

function renderReadinessResult(node, result) {
  const nextSteps = result.nextSteps.length
    ? `<ol>${result.nextSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`
    : `<p class="summary-copy">No major blockers were detected. Final verification and reminders should be enough.</p>`;

  node.innerHTML = `
    <article class="quiz-result-card">
      <div class="mode-row">
        <span class="pill">${escapeHtml(result.label)}</span>
        <span class="pill">${result.score}% readiness</span>
      </div>
      <h3>Your readiness score</h3>
      <p class="summary-copy">${escapeHtml(result.summary)}</p>
      <div class="quiz-next-steps">
        <h4>Suggested next steps</h4>
        ${nextSteps}
      </div>
    </article>
  `;
}

function readFormProfile(form) {
  const formData = new FormData(form);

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

function renderAssistantResult(node, result) {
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

  if (!result.actions.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No extra service actions were required for this profile.";
    actionsGrid.append(empty);
  } else {
    for (const action of result.actions) {
      const article = document.createElement("article");
      article.className = "action-card";
      article.innerHTML = `
        <div>
          <p class="action-service">${escapeHtml(action.service)}</p>
          <h3 class="action-title">${escapeHtml(action.title)}</h3>
          <p class="action-reason">${escapeHtml(action.reason)}</p>
        </div>
        <a class="action-link" target="_blank" rel="noreferrer noopener" href="${action.url}">Open ${escapeHtml(action.service)}</a>
      `;
      actionsGrid.append(article);
    }
  }

  actionsCard.append(actionsGrid);

  const footer = document.createElement("p");
  footer.className = "footer-note";
  footer.textContent = "Privacy note: the app never stores your Gemini API key. Cloud Run can optionally use a server-side Google Civic Information API key for live official election lookup.";

  node.append(summaryCard, rationaleCard, checklistCard, actionsCard, footer);
}

async function appendGoogleCivicSection(node, profile, googleServicesConfig) {
  const card = document.createElement("section");
  card.className = "list-card";
  card.innerHTML = `<h3>Live Google civic data</h3>`;
  node.append(card);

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
        Add a full address to use the Google Civic Information API lookup. This is especially useful where polling places,
        election officials, and ballot context are available from the returned civic data.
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

  return officials.map((stateEntry) => {
    const body = stateEntry.electionAdministrationBody || {};
    return `
      <div class="lookup-entry">
        <strong>${escapeHtml(body.name || stateEntry.name || "Election administration body")}</strong>
        <p>${escapeHtml(body.electionInfoUrl || body.votingLocationFinderUrl || "Official election contact data returned.")}</p>
      </div>
    `;
  }).join("");
}

function renderContests(contests) {
  if (!contests.length) {
    return `<p class="lookup-item">No contest summary was returned for this address.</p>`;
  }

  return contests.map((contest) => `
    <div class="lookup-entry">
      <strong>${escapeHtml(contest.office || contest.referendumTitle || "Contest")}</strong>
      <p>${escapeHtml(contest.level?.[0] || contest.type || "Election contest context from Google civic data.")}</p>
    </div>
  `).join("");
}

function appendGeminiCard(node, text) {
  const card = document.createElement("section");
  card.className = "list-card";
  card.innerHTML = `
    <h3>Gemini civic coaching layer</h3>
    <p class="summary-copy">${escapeHtml(text).replaceAll("\n", "<br />")}</p>
  `;
  node.append(card);
}

function appendSavePlanCard(node, profile, result, statusNode) {
  const firebase = getFirebaseState();
  const card = document.createElement("section");
  card.className = "list-card";

  if (!firebase.configured) {
    card.innerHTML = `
      <h3>Firebase saving</h3>
      <p class="summary-copy">Firebase is not configured yet. Fill in <code>firebase.init.js</code> if you want sign-in and saved-plan support.</p>
    `;
    node.append(card);
    return;
  }

  card.innerHTML = `
    <h3>Save this plan</h3>
    <p class="summary-copy">Signed-in users can store generated guidance in Firestore and revisit it from the profile page.</p>
    <div class="button-row">
      <button type="button" class="primary-btn" id="save-plan-btn">Save To Profile</button>
    </div>
  `;
  node.append(card);

  card.querySelector("#save-plan-btn")?.addEventListener("click", async () => {
    const auth = getAuthSnapshot();
    if (!auth.currentUser) {
      openAuthModal("Sign in first, then come back and save this plan.");
      return;
    }

    try {
      statusNode.classList.remove("error");
      statusNode.textContent = "Saving this plan to Firebase...";
      await savePlanToFirebase({
        mode: result.mode,
        headline: result.headline,
        summary: result.summary,
        location: profile.location,
        persona: profile.persona,
        checklist: result.checklist.slice(0, 4)
      });
      statusNode.textContent = "Plan saved to your Firebase profile.";
    } catch (error) {
      statusNode.classList.add("error");
      statusNode.textContent = error?.message || "Unable to save the plan right now.";
    }
  });
}

function renderList(items, ordered = false) {
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</${tag}>`;
}

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

function playConfirmationBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    const context = new AudioCtx();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.frequency.value = 800;
    gain.gain.value = 0.12;
    oscillator.start();
    window.setTimeout(() => {
      oscillator.stop();
      context.close();
    }, 120);
  } catch {}
}

function clearResult(node) {
  node.innerHTML = "";
}

function syncRangeValue(input, output) {
  output.value = input.value;
  output.textContent = input.value;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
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

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
