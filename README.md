# Saifur Rahman | 3D portfolio

The original Three.js office is the homepage. Each door links to an independent Flask page under /rooms/. The same destinations work through HTML links without WebGL.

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

## Editing and deployment

- Edit the public CV data and room defaults in portfolio-app/portfolio/profile.py. Published Studio entries take precedence per category. Only publish reviewed files. Certificates and gallery items need Studio uploads.
- Edit the lobby and rooms in templates/home.html, the scene in static/js/studio3d.js and themes in static/css/style.css. The scene loads Three.js from jsDelivr.
- About & Career includes a local keyword search in static/ask.js. Questions stay in the browser. No API key is needed.
- On Linux use portfolio-app as the service root, install requirements.txt and start gunicorn with `gunicorn --bind 0.0.0.0:$PORT wsgi:app`. Use HTTPS, persistent PORTFOLIO_DATA_DIR and a private PORTFOLIO_SECRET_KEY. Set PORTFOLIO_ORIGIN to the verified site origin for canonical links and sitemap.xml.
- Test /health, all eight doors, the guided tour, keyboard navigation and contact before publishing. Check the database and media for private content.

## Studio uploads

On localhost open /studio/setup once, create your own login and sign in. Use /studio/gallery/new for event albums (up to 12 photos, total request under 8 MB), /studio/certificate/new for certificates, and /studio/activity/new for work meetings and collaborations. Choose Published to display a record. Keep the database and media directory together when migrating. Only certificate metadata is included in Git. The owner must initialize Studio before exposing a server publicly.
