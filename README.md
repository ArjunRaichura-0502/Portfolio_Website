# Arjun Raichura — Portfolio Website

A responsive personal portfolio for Arjun Raichura, a Computer Engineering (CSE-DS) student at S.V.K.M. Dwarkadas J. Sanghvi College of Engineering. It brings together his background, credentials, technical interests, projects, writing, and contact details in one interactive site.

## Preview

The first screen is an Aurora-styled sign-in or account-creation page. After authentication, visitors can explore the portfolio. The sketch below is a layout guide, not a screenshot:

```text
+------------------------------------------------------------------------------+
| AURORA                                      Join Aurora                     |
|                                                                              |
|  [Full-height video / welcome panel]     Create New Profile                  |
|                                          [ Google ]  [ GitHub ]              |
|  1  Register your identity               First name       Last name          |
|  2  Configure your studio                Email                              |
|  3  Finalize your profile                Password                           |
|                                          [ Create Account ]                  |
|                                          Already a member? Log in            |
+------------------------------------------------------------------------------+

  After sign-in
+------------------------------------------------------------------------------+
| ARJUN RAICHURA     About  Education  Certificates  Skills  Projects  ...     |
|                                                                              |
|  INTRO / HERO                                                               |
|  Data-driven code. Sharp prompts. Calm execution.                            |
|                                                                              |
|  About -> Education -> Certificates -> Skills -> Projects -> Datasets       |
|  -> Activities & Hobbies -> Blog -> Contact                                  |
+------------------------------------------------------------------------------+
```

The portfolio supports light and dark themes, responsive layouts, animated section reveals, and a navigation bar for its content sections.

## What's included

- **Authentication:** Email/password account creation and sign-in, plus Google and GitHub sign-in through Firebase Authentication.
- **About and introduction:** Personal profile, introduction, and portfolio hero.
- **Education:** Computer Engineering (CSE-DS) studies and academic focus areas.
- **Certificates:** IBM Python for Data Science and AI, NVIDIA AI Infrastructure and Operations Fundamentals, and LIBF Expo credentials, with verification links and PDF copies.
- **Technical skills:** Python, Pandas, NumPy, prompt engineering, and Java.
- **Projects:** A featured portfolio project and a section for future projects.
- **Datasets:** A placeholder for planned datasets, benchmarks, and notebooks.
- **Activities and interests:** Extracurricular work, personal skills, hobbies, and interests.
- **Blog:** Interactive field notes on Python/data workflows, prompt engineering, AI infrastructure, and event operations.
- **Contact:** Email, LinkedIn, GitHub, and a validated message form. Form submissions are saved in the visitor's browser storage; they are not sent to a server. The confirmation view offers a link to compose an email in Gmail.
- **Firebase profile sync:** Verified user profiles are stored in Firestore under a private per-user document, governed by `firestore.rules`.

## Tech stack

- React 19 and TypeScript
- Vite 8
- Tailwind CSS 4
- Firebase Authentication and Cloud Firestore
- Motion animations and Lucide icons

## Run locally

You need a compatible Node.js installation or [Bun](https://bun.sh/).

```bash
# Clone the repository and enter it
git clone https://github.com/ArjunRaichura-0502/Portfolio_Website.git
cd Portfolio_Website

# Install dependencies and start the development server
bun install
bun run dev
```

Open <http://localhost:3000>.

Alternatively, use npm:

```bash
npm install
npm run dev
```

The repository includes `firebase-applet-config.json` for its Firebase app. To use authentication and Firestore in your own Firebase project, update that configuration, enable the sign-in providers you intend to use in Firebase Console, and deploy the included `firestore.rules` to the configured Firestore database.

## Build and type-check

```bash
bun run lint   # TypeScript type-check (tsc --noEmit)
bun run build  # Production build into dist/
bun run preview # Serve the production build locally
```

Use `npm run` with the same script names if you installed dependencies with npm.

## Project structure

```text
.
├── public/assets/       # Certificate PDFs and other public media
├── src/
│   ├── assets/           # Portfolio and certificate imagery
│   ├── components/       # Page sections and shared UI
│   ├── data/             # Portfolio content
│   ├── utils/            # Portfolio logic and focused tests
│   ├── App.tsx           # Authentication flow and page composition
│   ├── firebase.ts       # Firebase initialization and profile sync
│   └── index.css         # Global styles and theme tokens
├── firestore.rules      # Firestore access and profile validation rules
├── index.html           # Document metadata and theme initialization
├── package.json         # Scripts and dependencies
└── vite.config.ts       # Vite and Tailwind configuration
```

## Scripts

| Script | Description |
| --- | --- |
| `dev` | Start the Vite development server on port 3000 |
| `build` | Build the production site into `dist/` |
| `preview` | Preview the production build locally |
| `lint` | Run the TypeScript no-emit check |
