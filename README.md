# SAFI — Safety & Permit Operations Platform

A JavaScript-only MERN application foundation for the two SAFI modules:
- **Safety Check** — high-risk job sign-in/sign-out and live safety alerts.
- **Permit Tracker** — operator permit submissions, SAP job-closure entries, matching, pending permits, and unmatched closures.

The project is designed for desktop/tablet-first enterprise use while remaining responsive on mobile. The UI uses Tailwind CSS utility classes; `src/index.css` contains only Tailwind directives and no traditional component styling.

## Important implementation boundary
This is a complete runnable **first foundation**, not an approved production deployment for NLNG. Real SAP connectivity, NLNG identity-card readers, corporate single sign-on, production hosting, security approval, load testing, and exact NLNG business rules require NLNG's IT/SAP/Safety teams. The app does not connect to SAP automatically in this version: SAP Personnel enter closure records manually. The API is structured so an approved SAP integration can be added later.

Unmatched records are investigation flags, not automatic findings of misconduct. Operator permits remain pending across midnight and are never cleared merely because a day ends.

## Requirements
- Node.js 20+
- MongoDB 7+ (local or hosted)
- npm

## Run locally

### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run seed:admin
npm run dev
```

### 2. Frontend (new terminal)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Frontend: http://localhost:5173  
Backend health: http://localhost:5000/api/health

The seed command creates an initial platform administrator using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `server/.env`. Change the password immediately and never use development credentials in production.

## First-use workflow
1. Sign in with the seeded administrator.
2. Admin creates/approves accounts for Operators, SAP Personnel, and Safety Personnel.
3. Operators submit signed permit numbers, area, and discipline.
4. SAP Personnel submit SAP-closed job references, permit number, area, and discipline.
5. SAFI attempts a match using **normalized permit number + area**. Discipline is retained for filtering and reporting, not used as the primary matching key in this initial version.
6. An SAP closure without an operator permit is flagged `UNMATCHED_CLOSURE`.
7. An operator permit without a closure remains `PENDING_CLOSURE` across days until matched.
8. Safety Personnel use the authorized Safety Check dashboard/kiosk to sign high-risk jobs in and out using permit number + equipment tag.

## Roles
- `ADMIN`: application-wide administration.
- `OPERATOR`: Permit Tracker operator workflows.
- `SAP_PERSONNEL`: Permit Tracker SAP closure entry.
- `SAFETY_PERSONNEL`: Safety Check workflows.

These roles are deliberately separate. Operator/SAP accounts do not grant Safety Check access, and Safety Personnel accounts do not grant Permit Tracker access.

## Configuration
See `server/.env.example` and `client/.env.example`.

## Production checklist (must be completed before an NLNG pilot)
- Confirm exact permit/job identifiers, area rules, discipline list, and legitimate matching exceptions with NLNG.
- Decide how to prevent unauthorized sign-out at the Safety Check kiosk. Permit + equipment tag is a lookup key, not proof of identity.
- Add corporate SSO/strong MFA and device management as required by NLNG.
- Obtain written authorization and SAP integration specifications before connecting to SAP.
- Configure HTTPS, secure secrets, backups, monitoring, audit retention, and disaster recovery.
- Conduct security review, privacy review, penetration testing, accessibility checks, and load tests at the target concurrency.
- Validate real-time alert delivery and provide an approved fallback if network connectivity fails.
- Define alert acknowledgement/escalation, responsibility by plant area, and treatment of paused/break jobs.
- Review all copy, branding, safety language, and operating procedures with NLNG. SAFI supports safety personnel; it does not replace permit-to-work controls or professional judgement.

## Performance approach
The frontend uses route-level code splitting, TanStack Query caching, background refetching, and responsive loading states. The backend uses indexed MongoDB fields, pagination, rate limiting, validation, and Socket.IO for live active-job updates. These choices support performance, but **10,000-user capacity must be demonstrated by load testing against the actual infrastructure**.

## Main folders
- `client/` — React + Vite + Tailwind frontend
- `server/` — Express + MongoDB API, auth, models, business logic, Socket.IO
