# JobHunt — Job Search & Application Tracker

A full-stack web app to search for jobs and track your applications.

## Features

- **Smart Job Search** — powered by JSearch API (aggregates LinkedIn, Indeed, Glassdoor)
- **Resume Upload** — upload a PDF or DOCX resume to auto-fill your search query and detect your skills
- **Manual Filters** — override any field: title, location, employment type, remote toggle
- **Application Tracker** — add, edit, and delete job applications with status tracking
- **Status Pipeline** — Applied → Interviewing → Offer / Rejected
- **Notes** — attach notes to each application (interview details, contacts, follow-ups)

---

## Quick Start

### 1. Get a JSearch API Key (free)

1. Go to [rapidapi.com](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch)
2. Sign up for a free account
3. Subscribe to JSearch (free tier: 200 requests/month)
4. Copy your **RapidAPI Key** from the dashboard

---

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and paste your key:

```
JSEARCH_API_KEY=your_rapidapi_key_here
PORT=3001
```

Start the backend:

```bash
npm run dev      # development (auto-restart)
# or
npm start        # production
```

The backend runs at **http://localhost:3001**.

---

### 3. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Project Structure

```
job-search-app/
├── backend/
│   ├── server.js          # Express entry point
│   ├── db.js              # SQLite setup & schema
│   ├── .env.example       # Copy to .env and add your API key
│   └── routes/
│       ├── search.js      # GET /api/search — proxies JSearch API
│       ├── applications.js# CRUD for tracked applications
│       └── resume.js      # POST /api/resume/parse — parses PDF/DOCX
├── frontend/
│   ├── vite.config.js     # Proxies /api → localhost:3001
│   └── src/
│       ├── App.jsx        # Layout + navigation
│       ├── App.css        # All styles
│       └── components/
│           ├── JobSearch.jsx   # Search page with resume panel
│           ├── JobTracker.jsx  # Applications table
│           └── JobModal.jsx    # Add/edit modal
└── README.md
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/search?query=&location=&remote=&page=` | Search jobs |
| POST | `/api/resume/parse` | Parse resume (multipart/form-data, field: `resume`) |
| GET | `/api/applications` | List all tracked applications |
| POST | `/api/applications` | Add an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

---

## Notes

- The SQLite database file (`jobtracker.db`) is created automatically in the `backend/` folder on first run.
- JSearch free tier allows 200 requests/month. Upgrade for more.
- Resume parsing works best with plain-text PDFs (not scanned images).
