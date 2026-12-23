# HireWise AI

**Intelligent Candidate Screening and Recruitment Automation System**

HireWise AI is a full-stack web application that streamlines initial recruitment screening by parsing PDF, DOCX, and TXT resumes into structured candidate profiles, extracting requirements from job descriptions, executing an explainable multi-stage AI screening pipeline, and supporting audited, human-reviewed shortlisting decisions.

## Live Application

- **Working Frontend URL:** [https://ais-pre-twox27gujfc67kndthq5yw-1040342878123.asia-northeast1.run.app](https://ais-pre-twox27gujfc67kndthq5yw-1040342878123.asia-northeast1.run.app)

> **Note:** Sign in with Google to access your private workspace, upload resumes, create job roles, or load the built-in sample dataset from the **Overview** screen.

## Curriculum Objectives Implemented

1. **Recruitment Requirements & AI Screening Architecture**
   Interactive five-stage system blueprint inside **Evaluation & Architecture** detailing data flow, API boundaries, safeguards, and configurable job rubric weights (Skills, Experience, Education, Role Alignment).
2. **Resume Parsing & Candidate Information Extraction**
   Server-side upload endpoint (`POST /api/resumes/parse`) handling PDF (multimodal Gemini extraction), DOCX (Mammoth text extraction + structured parsing), TXT, and pasted resume text with strict validation and in-memory processing.
3. **AI-Powered Candidate Matching & Screening Agents**
   Stateful four-node screening pipeline (`POST /api/screenings/run`) executed on the Express backend using `@google/genai`:
   - **Node 1 — Requirement Decomposition:** Converts job descriptions and rubric weights into objective competencies.
   - **Node 2 — Evidence & Skills Matcher:** Cross-references requirements against an anonymized candidate profile and extracts verbatim evidence quotes.
   - **Node 3 — Rubric Scoring & Fairness Audit:** Computes deterministic weighted scores server-side and records bias/fairness caution notes.
   - **Node 4 — Explainable Synthesis:** Produces an executive summary, strengths, gaps, and tailored interview questions with a full execution trace.
4. **Interactive Recruitment Management Application**
   Responsive React + TypeScript + Vite + Tailwind CSS workspace featuring **Overview**, **Job Roles**, **Candidates**, **Screening Lab**, **Compare Applicants** (with Recharts dimension chart), **Blind Review Mode**, and **Human Recruiter Decision** tracking.
5. **Evaluation, Testing & Deployment**
   Live **System Evaluation & Reliability Suite** (`POST /api/evaluations/run`) testing request schema validation, rubric normalization, DOCX parser availability, blind PII isolation, server-side key boundary, and live structured Gemini API responsiveness.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, Lucide React
- **Backend:** Express 4, TypeScript (`tsx` in dev, `esbuild` bundle in production), Multer, Mammoth, Zod
- **AI Integration:** `@google/genai` server-side Interactions API (`gemini-helium`)
- **Database & Auth:** Firebase Authentication (Google Sign-In) & Cloud Firestore with hardened security rules (`firestore.rules`)

*Note on runtime stack:* Because this deployment runs on Node.js/TypeScript rather than Python, document extraction and the multi-stage agent graph are implemented in TypeScript on Express with Mammoth, Multer, and the Gemini SDK to fulfill all curriculum objectives end to end.

## Security & Responsible AI Safeguards

- **Server-Side Secrets:** `GEMINI_API_KEY` is accessed strictly on the backend and never exposed to client bundles or API responses.
- **Upload Validation:** Resumes are restricted to `.pdf`, `.docx`, and `.txt` up to 10 MB, handled in memory without writing files to disk.
- **Blind Evaluation & Human Review:** Node 2 scoring strips candidate names, contact information, and institution names; **Blind Review Mode** masks identities across the UI. All screening results are framed as decision support requiring human review.
- **Firestore Access Control:** Rules in `firestore.rules` enforce owner-only isolation (`ownerId == request.auth.uid`), email-verified writes, strict schema/length checks, immutable ownership/timestamps, and append-only `auditLogs`.

## Project Structure

```text
├── server.ts                          # Express server, API routes, Vite middleware
├── firebase-blueprint.json            # Data model intermediate representation
├── firestore.rules                    # Production Firestore security rules
├── firestore.rules.test.ts            # Security rule test case catalog
├── security_spec.md                   # Security invariants & threat scenarios
├── eslint.config.mjs                  # ESLint security rules config
├── index.html                         # HTML entry point and fonts
├── package.json                       # Scripts and dependencies
└── src/
    ├── App.tsx                        # Workspace shell, auth gate, CRUD handlers
    ├── index.css                      # Tailwind v4 theme and typography tokens
    ├── lib/
    │   ├── firebase.ts                # Firebase initialization & error handler
    │   ├── db.ts                      # Typed Firestore data layer
    │   ├── types.ts                   # Shared TypeScript interfaces
    │   ├── validation.ts              # Blueprint-synced payload sanitization
    │   └── sampleData.ts              # Optional user-triggered sample dataset
    └── components/
        ├── SignInScreen.tsx           # Google Sign-In landing screen
        ├── Sidebar.tsx                # Navigation & Blind Review toggle
        ├── OverviewView.tsx           # KPI strip, top rankings, audit activity
        ├── JobsView.tsx               # Job directory & rubric display
        ├── JobModal.tsx               # Create/edit job + AI skill extraction
        ├── CandidatesView.tsx         # Candidate directory & profile drawer
        ├── ResumeUploadModal.tsx      # PDF/DOCX/TXT upload & text paste parser
        ├── ScreeningLabView.tsx       # 4-stage agent runner, report, trace, decisions
        ├── CompareView.tsx            # Recharts score chart & comparison matrix
        ├── ArchitectureEvalView.tsx   # 5-stage diagram & live evaluation runner
        └── ErrorBoundary.tsx          # Runtime & Firestore error boundary
```

## Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your values:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   APP_URL="http://localhost:3000"
   ```
3. **Run the development server**
   ```bash
   npm run dev
   ```
   The Express + Vite server listens on `http://localhost:3000`.
4. **Type-check, build, and start for production**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```
5. **Lint Firestore security rules**
   ```bash
   npx eslint firestore.rules
   ```

## Important Notes

- Do **not** commit real API keys or `.env` files to version control.
- Review and test `firestore.rules` thoroughly before deploying to a shared or public organization environment.
