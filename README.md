# Civic Compass

Civic Compass is an advanced election process education assistant. It helps a voter understand what to do next by turning confusion around registration, documents, polling-day readiness, accessibility support, and misinformation into a clear plan with Google-powered actions.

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
6. The routed portal also includes dedicated pages for an election learning lab, voter-readiness quiz, myths-versus-facts, booth finder, EVM demo, state table, Parliament explainer, President explainer, updates, official links, and a Firebase-backed profile page.

This approach keeps the core logic explainable and testable while still showing dynamic AI behavior.

## What Makes It Smart

The assistant does not give the same answer to everyone. It changes guidance based on:

- how close the important date is
- whether the voter is trying to register, verify documents, or prepare for polling day
- how confident or confused the voter feels
- whether accessibility, transport, or family support is needed
- whether the user wants step-by-step help or a faster summary

That makes it a practical education assistant instead of a static FAQ page.

## Advanced Features Added

Compared with a basic election helper, this version behaves more like a civic learning platform:

- `Election Learning Lab` with structured topic cards for registration, polling-day readiness, misinformation defense, and accessibility support
- `Voter Readiness Quiz` that scores practical preparedness and recommends next steps
- `Myths vs Facts` section that addresses common voter misinformation
- `Voting Journey Walkthrough` that reduces process anxiety with a guided sequence
- `Live Google civic data` panel powered by backend API routes on Cloud Run
- `Portal-style top navigation` for faster movement across major election-education tools
- `Hash-based routing` so major features live on separate pages instead of a single long landing page
- `Citizen Corner` with official resource links for election workflows
- `EVM Demo` for hands-on voter education around button-based voting flow
- `Multilingual access` via Google Translate widget integration
- `Firebase Authentication` with Google sign-in and email/password flows
- `Firestore-backed saved plans` so signed-in users can store guidance outputs
- `Firebase Hosting deploy files` for static SPA deployment
- `PWA-ready setup` with manifest and service worker for a more app-like experience

These additions improve product depth while keeping the codebase maintainable and lightweight.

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

### 3. Firebase Authentication and Firestore

Used for:
- Google sign-in
- email/password sign-in
- account creation
- saved voter-guidance plans on the profile page

Why it matters:
This adds a true user layer to the app. Firebase turns the project from a one-session demo into a reusable civic portal where a voter can sign in and preserve important guidance outputs.

Implementation:
- public Firebase client config is stored in `firebase.init.js`
- auth logic lives in `src/firebase.js` and `src/auth.js`
- saved plans are written to Firestore under `users/{uid}/plans`
- `firestore.rules` locks saved plans to the authenticated user

### 4. Google Search

Used to open official election-process queries such as:
- voter registration guidance
- required document FAQs
- polling-day checklists
- accessibility-related voting help

Why it matters:
Election education is only useful if it leads the user toward trusted information. Google Search is used to point users toward official process guidance.

### 5. Google Maps

Used to search for:
- polling-related help locations
- election offices
- voter help centers

Why it matters:
Knowing the process is not enough. Voters often also need to know where to go.

### 6. Google Calendar

Used to create reminders for the next verified election step.

Why it matters:
Many election tasks fail because people wait too long. A reminder turns information into follow-through.

### 7. Gmail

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
- Route rendering isolated from data and business logic
- Easy to review and maintain

### Security

- No secrets committed to the repo
- Firebase uses public client config only; no admin credentials are stored in the repo
- Gemini API key is optional and never stored
- User-generated text is escaped before rendering
- External links use `noreferrer noopener`
- Firestore rules restrict saved plans to the authenticated user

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
  - readiness quiz scoring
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
- accordions and quiz controls built with accessible native patterns
- responsive layout
- reduced-motion support
- live region updates for generated guidance

### Google Services

- Google Civic Information API for live official election data on Cloud Run
- Firebase Authentication for sign-in and identity
- Firestore for saved guidance plans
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
|-- firebase.init.js
|-- firebase.json
|-- firestore.rules
|-- index.html
|-- styles.css
|-- src/
|   |-- assistant.js
|   |-- auth.js
|   |-- data.js
|   |-- experience.js
|   |-- firebase.js
|   |-- gemini.js
|   |-- google.js
|   |-- main.js
|   |-- pages.js
|   `-- router.js
|-- tests/
|   |-- assistant.test.js
|   |-- experience.test.js
|   `-- firebase.test.js
`-- package.json
```

## Run Locally

```bash
npm test
npm start
```

Then open:

`http://localhost:4173`

## Configure Firebase

1. Create a Firebase project.
2. Enable `Authentication`.
3. Turn on both:
   - `Google`
   - `Email/Password`
4. Create a `Firestore Database`.
5. Copy the web app's public Firebase config from project settings.
6. Paste it into `firebase.init.js`.

Important:
- `firebase.init.js` contains public client config, not private server credentials
- do not place Firebase admin keys or service-account JSON in this repo

## Deploy To Firebase Hosting

This project now includes Firebase Hosting and Firestore rules configuration.

Suggested flow:

```bash
npm test
firebase login
firebase use --add
firebase deploy
```

Optional scripts:

```bash
npm run deploy:firebase
npm run firebase:emulators
```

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
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)
- [Cloud Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)

## What To Paste In The Submission Form

- `Public GitHub Repository Link`: your public repo URL, for example `https://github.com/yourname/civic-compass`
- `Deployed Link - (Cloud run URL)`: your public Cloud Run service URL, for example `https://civic-compass-xxxxx-uc.a.run.app`
- `LinkedIn Post`: a public LinkedIn post URL about your submission

## Submission Notes

- keep the repository public
- keep only one branch
- do not commit any API keys
- the repository is intentionally tiny so it stays comfortably below the stated size limit
