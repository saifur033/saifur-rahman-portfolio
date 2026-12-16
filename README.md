# Saifur Rahman | Recruiter portfolio

The English homepage is server-rendered with Flask. It works without a database of profile content or an AI service. The existing application still initializes SQLite for its other routes.

## Run and verify

From the repository root with Python 3.12, run the following commands in PowerShell.

```powershell
cd portfolio-app
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m compileall -q app.py portfolio
python -m unittest discover -s tests
node --check static/ask.js
python app.py
```

Open http://127.0.0.1:5000/ or set PORT before starting. Node is optional for the syntax check. Flask renders templates on request, so there is no separate frontend build.

## Edit

- Change jobs, stories, links, skills and education in portfolio/profile.py. Only publish verified, public facts. Keep anchors stable for shared links.
- Edit layout, highlight numbers and campus copy in templates/recruiter.html. The landscape is decorative SVG in templates/terrain.svg. Styles live in static/recruiter.css. Fonts load from Google Fonts with system fallbacks.
- Print résumé uses the browser print dialog, including Save as PDF. It prints all stories even when filtered. Never put a private CV in static files.
- static/ask.js searches the visible copy and keywords locally, including filtered stories. No prompts leave the page, no credentials are required and there is no API quota. Check an unknown question, source links, mobile menu and keyboard focus after edits.

## Deploy the English homepage

Use portfolio-app as the service root. Install requirements.txt and run `gunicorn --bind 0.0.0.0:$PORT wsgi:app` on Linux. Configure persistent PORTFOLIO_DATA_DIR, a private PORTFOLIO_SECRET_KEY and HTTPS. Set PORTFOLIO_ORIGIN to the verified HTTPS origin without a path to enable the canonical link and /sitemap.xml. Environment values must be set by the host. Check / and /health before switching traffic.

The previous Studio and room routes remain in the codebase. The new homepage does not link to them or read Studio edits. For a recruiter-only deployment expose only /, /health, /sitemap.xml, /static/ask.js and /static/recruiter.css at the reverse proxy. Keep legacy content private until separately reviewed.

---

## Archived application notes

The following material describes the earlier 3D version.

# Saifur Rahman — Portfolio

A Flask and SQLite portfolio website with a private admin studio and an
interactive 3D experience.

## Run locally

### Windows

1. Open the `portfolio-app` folder.
2. Double-click `START.bat`.
3. Open the local URL printed in the terminal.

The launcher creates a local virtual environment, installs the pinned
dependencies, and selects an available port between 5000 and 5010.

### Manual startup

From the repository root, run:

```powershell
cd portfolio-app
.\.venv\Scripts\python.exe app.py
```

The app uses port 5000 by default. Set the `PORT` environment variable first
to choose another port.

## Admin studio

Open `/studio` at the local URL. On first launch, create the private admin
account with an email address and a password of at least 12 characters.

## Project structure

- `portfolio-app/app.py` — Flask application entry point
- `portfolio-app/portfolio/` — application routes, database, and admin logic
- `portfolio-app/templates/` — public and admin HTML templates
- `portfolio-app/static/` — styles, scripts, and site assets
- `portfolio-app/requirements.txt` — pinned Python dependencies
- `portfolio-app/START.bat` — Windows startup launcher

The SQLite database, uploads, virtual environment, and generated secrets are
local-only and excluded from version control.
