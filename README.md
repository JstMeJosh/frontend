# SchoolLedger Frontend

The SchoolLedger web client is a responsive React application for school administrators and bursars. It provides a mobile-friendly workspace for tracking student fees, recording payments, and preparing parent reminders.

## What it can do

- Register and sign in to a school account
- View fee totals and search student records
- Add and edit student details and current-term fees
- Record payments and view the payment ledger
- Reverse a mistaken payment with a reason while preserving its history
- Archive and restore students without deleting their records
- Start a new term and review previous terms
- Export the selected term’s fee list as CSV
- Prepare a WhatsApp reminder for a guardian

The client records payments in the school ledger; it does not collect or process money.

## Technology

- React 19
- Vite
- Tailwind CSS 4
- Axios

## Requirements

- Node.js 20.19+ (or 22.12+)
- The SchoolLedger API running and reachable

## Run locally

From this directory:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` to the base URL of the API. For local development, the example file points to `http://localhost:5000`. Vite prints the web app URL when the development server starts.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run Oxlint |
| `npm run build` | Create the production bundle in `dist/` |
| `npm run preview` | Preview the production bundle locally |

## Source layout

```text
src/
├── components/     # Shared interface components
├── features/       # Authentication, dashboard, student, and term workflows
├── pages/          # Page-level composition and state
├── services/       # API client and backend requests
└── utils/          # Currency, CSV, and error helpers
```

## Configuration and privacy

`VITE_API_URL` is a public build-time setting; do not put credentials or private keys in frontend environment variables. Student and guardian details are sensitive. Use sample data during demos, and only use real information when the school has authorized it and the deployment is appropriately protected.

