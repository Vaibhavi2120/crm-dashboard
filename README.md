# CRMFlow – CRM Dashboard with Marketing Research Module

A CRM web app built with Next.js, React, Tailwind CSS and an Express (Node.js) backend. The main deliverable is the **Marketing Research** module, placed inside a working CRM so it sits in a realistic app.

## Features

### Marketing Research module
- **Buyer Persona**: cards for Demographics, Psychographics, Career goals, plus Pain points and Preferred channels. Each card supports adding and removing entries dynamically.
- **Buyer Journey**: a 5 x 5 grid (Awareness, Engagement, Consideration, Decision, Onboarding x Touchpoints, Goals, Emotions, Pain Points, Opportunities). Click any cell to open a popup and add or delete items.
- **Competitors**: searchable table with add, delete and bulk delete.
- **Trend API**: enter a keyword and fetch trend scores and growth from the backend (`/api/trends`). Currently a mock endpoint, see Notes.

### CRM pages
- **Home** and **Dashboard** with count-up numbers and an animated area chart. Counts for clients, leads, personas and competitors are live.
- **Clients**, **Leads** and **Groups** with search, filters, add, edit, delete and bulk actions.
- Additional pages: Tasks, Invoices, Team, Services, DSC and F Signer.

## Tech stack
- Frontend: Next.js, React, Tailwind CSS
- Backend: Node.js, Express
- Storage: a JSON file on the server (`backend/data/db.json`), no database setup needed

## Getting started

You need Node.js 18 or newer. Run the backend and the frontend in two separate terminals.

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
The API runs on http://localhost:5000. Open that address to see a status page with all collections and a Trend API tester.

### 2. Frontend
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server status, uptime and collection names |
| GET | `/api/:collection` | Get saved data of a collection |
| PUT | `/api/:collection` | Save data, body: `{ "value": [...] }` |
| DELETE | `/api/:collection` | Clear a collection |
| GET | `/api/trends?keyword=...` | Trend scores for a keyword |

Collections: `persona`, `journey`, `competitors`, `clients`, `leads`, `groups`, `tasks`, `invoices`, `team`, `services`, `dsc`, `fsigner`.

## Project structure
```
crm-dashboard/
├── src/app/              # Next.js pages and components
│   └── components/       # MarketingResearch, Dashboard, CrmPages
├── public/
└── backend/              # Express server
    └── server.js
```

## Notes
- **Sample data**: the clients, leads and groups shown on first load are demo data for presentation. Some client names are taken from the reference screenshot, the rest are made up.
- **Trend API** is a mock endpoint that returns deterministic numbers for a keyword. It can be swapped for a real provider (for example Google Trends or SerpAPI) inside `buildTrends()` in `backend/server.js`.
- The theme follows the reference Clients page (cards, rounded corners, table layout). Colors can be changed in `src/app/globals.css`.
