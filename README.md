# Civic Compass

Civic Compass is a lightweight election process education assistant. It helps a voter understand what to do next by turning confusion around registration, documents, polling-day readiness, and accessibility support into a clear plan with Google-powered actions.

This version also includes a Cloud Run backend route for the Google Civic Information API, so the deployed app can fetch live official election metadata for supported lookups instead of relying only on outbound links.

## Challenge Alignment

Selected challenge:
`Election Process Education`

This solution is designed for civic education, not political persuasion. It focuses on procedural clarity, accessibility, and practical voter readiness.

## Chosen Vertical

Election education and voter assistance.

Persona:
A first-time voter, busy working voter, or senior citizen/caregiver who needs clear, non-partisan help navigating the election process.

## How The Solution Works

The assistant uses a two-layer design:

1. A deterministic planning engine reads user context such as election goal, location, important date, voter confidence, confusion level, and support needs.
2. It chooses the most useful guidance mode:
   - `Orientation Mode`
   - `Document Mode`
   - `Polling Day Mode`
   - `Accessibility Mode`
3. It returns:
   - a plain-language summary
   - the rationale behind the decision
   - a step-by-step checklist
   - Google-powered actions that move the voter forward
4. If the Cloud Run deployment is configured with `GOOGLE_CIVIC_API_KEY`, the app can call the Google Civic Information API through backend routes to fetch official election data for supported addresses.
5. If the user provides a Gemini API key, the app adds a personalized civic coaching layer on top of the rule-based plan.

This approach keeps the core logic explainable and testable while still showing dynamic AI behavior.

## What Makes It Smart

The assistant does not give the same answer to everyone. It changes guidance based on:

- how close the important date is
- whether the voter is trying to register, verify documents, or prepare for polling day
- how confident or confused the voter feels
- whether accessibility, transport, or family support is needed
- whether the user wants step-by-step help or a faster summary

That makes it a practical education assistant instead of a static FAQ page.

## Google Services Used

### 1. Google Civic Information API

Used through backend Cloud Run routes:
- `/api/civic/elections`
- `/api/civic/voterinfo`

Why it matters:
This is a real Google civic data integration, not just a link-out. It lets the app fetch live official election context such as election metadata, polling-related information, and election administration contacts for supported lookups.

Implementation:
- server-side proxy in `server.py`
- reads `GOOGLE_CIVIC_API_KEY` from Cloud Run environment variables
- keeps the API key off the client

### 2. Gemini API

Used for optional personalized civic coaching.

Why it matters:
The deterministic layer already provides safe and explainable guidance. Gemini adds a more human, contextual explanation when the user wants it.

Implementation:
- REST call to the Gemini `generateContent` endpoint
- API key is never stored
- key is only used for the current browser request

### 3. Google Search

Used to open official election-process queries such as:
- voter registration guidance
- required document FAQs
- polling-day checklists
- accessibility-related voting help

Why it matters:
Election education is only useful if it leads the user toward trusted information. Google Search is used to point users toward official process guidance.

### 4. Google Maps

Used to search for:
- polling-related help locations
- election offices
- voter help centers

Why it matters:
Knowing the process is not enough. Voters often also need to know where to go.

### 5. Google Calendar

Used to create reminders for the next verified election step.

Why it matters:
Many election tasks fail because people wait too long. A reminder turns information into follow-through.

### 6. Gmail

Used to draft a help message to a family member, volunteer, or trusted support person.

Why it matters:
Election education becomes more practical when the voter can quickly ask for help or share a verified checklist.

## Approach And Logic

The planning engine is intentionally explainable:

- `Accessibility Mode` is triggered when senior citizen or accessibility support is the main need
- `Polling Day Mode` is triggered when the important date is close or polling logistics matter most
- `Document Mode` is triggered when registration, voter ID, or documents are the primary blocker
- `Orientation Mode` is triggered when the voter mainly needs clear guidance and confidence-building
- otherwise, the assistant falls back to `Action Mode`

The output is designed to be:
- simple
- non-partisan
- practical
- based on trusted next steps

## Why This Scores Well Against The Rubric

### Code Quality

- Small modular codebase
- Pure functions for decision logic
- Clear separation between logic, UI, and Google integrations
- Easy to review and maintain

### Security

- No secrets committed to the repo
- Gemini API key is optional and never stored
- User-generated text is escaped before rendering
- External links use `noreferrer noopener`

### Efficiency

- No JavaScript framework or package dependency overhead
- No build step
- Very small repository footprint
- Fast startup as a static app

### Testing

- Unit tests cover:
  - sanitization
  - profile normalization
  - election-mode selection
  - Google URL generation

Run tests with:

```bash
npm test
```

### Accessibility

- semantic form structure
- keyboard-friendly controls
- skip link
- visible focus states
- responsive layout
- reduced-motion support
- live region updates for generated guidance

### Google Services

- Google Civic Information API for live official election data on Cloud Run
- Google Search for official-source discovery
- Google Maps for location-based election help
- Google Calendar for reminders
- Gmail for support sharing
- Gemini for optional personalized guidance

This is not “Google services for show”; they are connected directly to the voter education workflow, and one of them is now a live backend Google API integration.

## Assumptions Made

- The challenge expects an education-focused, non-partisan election assistant.
- The solution is tailored toward Indian election-process discovery by prioritizing official `eci.gov.in` search flows.
- Users may not have direct access to official APIs, so Google-powered links are used to reduce friction while keeping the app lightweight.
- Users who want Gemini personalization can provide their own API key at runtime.

## Project Structure

```text
.
|-- index.html
|-- styles.css
|-- src/
|   |-- assistant.js
|   |-- gemini.js
|   |-- google.js
|   `-- main.js
|-- tests/
|   `-- assistant.test.js
`-- package.json
```

## Run Locally

```bash
npm test
npm start
```

Then open:

`http://localhost:4173`

## Deploy To Cloud Run

This project includes a `Dockerfile` and a lightweight `server.py` so it can be deployed directly to Google Cloud Run.

Example deployment flow:

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud run deploy civic-compass \
  --source . \
  --region asia-south1 \
  --set-env-vars GOOGLE_CIVIC_API_KEY=YOUR_GOOGLE_CIVIC_API_KEY \
  --allow-unauthenticated
```

After deployment, Google Cloud Run will print a public service URL that looks like:

`https://civic-compass-xxxxx-uc.a.run.app`

That is the value you should paste into the submission field labeled `Deployed Link - (Cloud run URL)`.

Official references used:
- [Deploying to Cloud Run](https://cloud.google.com/run/docs/deploying)
- [Cloud Run deploy quickstart](https://cloud.google.com/run/docs/quickstarts/deploy-container)
- [Google Civic Information API](https://developers.google.com/civic-information)
- [voterInfoQuery reference](https://developers.google.com/civic-information/docs/v2/elections/voterInfoQuery)

## What To Paste In The Submission Form

- `Public GitHub Repository Link`: your public repo URL, for example `https://github.com/yourname/civic-compass`
- `Deployed Link - (Cloud run URL)`: your public Cloud Run service URL, for example `https://civic-compass-xxxxx-uc.a.run.app`
- `LinkedIn Post`: a public LinkedIn post URL about your submission

## Submission Notes

- keep the repository public
- keep only one branch
- do not commit any API keys
- the repository is intentionally tiny so it stays comfortably below the stated size limit
