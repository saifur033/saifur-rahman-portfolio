import json
import os
import re
import tempfile
import time
import unittest
from pathlib import Path

class PortfolioSmokeTest(unittest.TestCase):
    def test_public_views_and_contact(self):
        with tempfile.TemporaryDirectory() as directory:

            from portfolio import create_app
            from portfolio.db import get_db

            app = create_app({'TESTING': True, 'DATABASE': Path(directory)/'test.db', 'MEDIA_DIR': Path(directory)})
            self.assertEqual(Path(app.config['DATABASE']).parent, Path(directory))
            client = app.test_client()
            with app.app_context():
                db = get_db()
                db.execute('UPDATE profile SET data=? WHERE id=1',
                           (json.dumps({'name':'Test Profile','email':'owner@example.test'}),))
                db.commit()

            self.assertEqual(client.get('/health').json, {'status': 'ok'})
            with app.app_context():
                db = get_db()
                db.execute("INSERT INTO content(kind,title,slug,data,status) VALUES(?,?,?,?,?)",
                           ("certificate", "Test credential", "test-id",
                            json.dumps({"credential_id": "TEST-0042"}), "published"))
                db.commit()
            projects = client.get("/rooms/projects?lang=en").get_data(as_text=True)
            for slug in ("attrition", "captions"):
                self.assertEqual(projects.count(f'id="{slug}"'), 1)
                self.assertLess(projects.index(f'id="{slug}"'), projects.index('id="hr-insight"'))
            self.assertIn('data-filter="hr analytics"', projects)
            self.assertIn('data-filter="text analysis"', projects)
            self.assertNotIn('project-cover-placeholder', projects)
            shots = re.findall(r'class="previewable project-shot" data-image="([^"]+)"', projects)
            self.assertNotIn("Source code ·", projects)
            self.assertEqual(len(shots), 15)
            self.assertEqual(len(set(shots)), len(shots))
            for path in shots:
                with client.get(path) as response:
                    self.assertEqual(response.status_code, 200)
            certificates = client.get("/rooms/certificates").data
            self.assertIn(b"TEST-0042", certificates)
            self.assertIn(b"test-0042", certificates)
            self.assertNotIn(b"10-Day Excel", certificates)
            page = client.get('/')
            self.assertEqual(page.status_code, 200)
            html = page.get_data(as_text=True)
            self.assertNotIn('id="hr-insight"', html)
            self.assertNotIn('id="about"', html)
            self.assertIn(b"100+ CVs", client.get('/rooms/about').data)
            self.assertIn(b"linkedin.com/in/saifurrahman019", client.get('/rooms/contact').data)
            self.assertNotIn("mailto:", html)
            from unittest.mock import patch
            with patch.dict(os.environ, PORTFOLIO_ORIGIN="https://example.test"):
                self.assertIn(b'https://example.test/', client.get('/sitemap.xml').data)
                self.assertIn(b'rel="canonical"', client.get('/').data)

            for element in ('quickPanel', 'studio3d'):
                self.assertIn(f'id="{element}"', html)
            self.assertIn('<html lang="en">', client.get('/?lang=bn').get_data(as_text=True))
            self.assertLess(html.index('id="studio3d"'), html.index('id="heroTitle"'))
            self.assertIn('class="route-btn active" data-route="research" type="button" aria-pressed="true"', html)
            self.assertNotIn('class="route-btn active" data-route="journey"', html)
            for room_id in ('about', 'projects', 'publications', 'outreach',
                            'certificates', 'trophies', 'gallery', 'contact'):
                url = f'/rooms/{room_id}?lang=en'
                self.assertIn(f'data-room="{room_id}" href="{url}"', html)
                page = client.get(url)
                self.assertEqual(page.status_code, 200)
                room_html = page.get_data(as_text=True)
                self.assertNotIn('id="studio3d"', room_html)
                self.assertIn(f'id="{room_id}"', room_html)
                self.assertIn('Back to 3D lobby', room_html)
                if room_id == 'projects':
                    self.assertIn('id="hr-insight"', room_html)
                    self.assertNotIn('id="trophies"', room_html)
            self.assertEqual(client.get('/rooms/not-a-room').status_code, 404)
            dashboard = client.get('/static/hr_insight/dashboard.png')
            self.assertEqual(dashboard.mimetype, 'image/png')
            self.assertTrue(dashboard.data.startswith(b'\x89PNG\r\n\x1a\n'))
            dashboard.close()
            token = re.search(r'name="csrf_token" value="([^"]+)"', room_html).group(1)
            response = client.post('/contact', data={
                'csrf_token': token, 'ts': str(time.time() - 5),
                'name': 'Test Visitor', 'email': 'visitor@example.test', 'message': 'Test message',
            })
            self.assertEqual(response.status_code, 200)
            self.assertTrue(response.json['ok'])
            self.assertEqual(client.post('/contact', data={}).status_code, 400)
            with app.app_context():
                self.assertEqual(get_db().execute('SELECT COUNT(*) FROM messages').fetchone()[0], 1)

    def test_event_photos(self):
        from io import BytesIO
        from PIL import Image
        from portfolio import create_app
        with tempfile.TemporaryDirectory() as folder:
            app = create_app(dict(TESTING=True, DATABASE=Path(folder)/"test.db",
                                  MEDIA_DIR=Path(folder), WTF_CSRF_ENABLED=False))
            client = app.test_client()
            self.assertIn(b"EWU Robotics Club", client.get("/rooms/about").data)
            outreach = client.get("/rooms/outreach").data
            for unrelated in (b"EWU Robotics Club", b"Skills Canvas", b"Job Utsob", b"Career Expo", b"internship candidates"):
                self.assertNotIn(unrelated, outreach)
            self.assertIn(b"GSTU Radio", outreach)
            self.assertEqual(outreach.count(b'class="outreach-card"'), 13)
            for slug in ('dhaka-center', 'weekly', 'campus-interview', 'campus-guidance'):
                self.assertEqual(outreach.count(f'id="{slug}"'.encode()), 1)
            about = client.get("/rooms/about").data
            self.assertIn(b'/rooms/about#events', about)
            self.assertIn(b'id="events"', about)
            self.assertIn(b"Excel Essentials", client.get("/rooms/certificates").data)
            self.assertEqual(client.get("/studio/gallery/new", follow_redirects=True).request.path, "/studio/setup")
            with client.session_transaction() as session:
                session["admin_id"] = 1
            self.assertIn(b"multiple", client.get("/studio/gallery/new").data)
            img = BytesIO()
            Image.new("RGB", (12,12)).save(img, format="PNG")
            photos = [(BytesIO(img.getvalue()), name) for name in ("a.png", "b.png")]
            result = client.post("/studio/gallery/new", data=dict(title="Example event", status="published", image=photos))
            self.assertEqual(result.status_code, 302)
            html = client.get("/rooms/gallery").get_data(as_text=True)
            self.assertEqual(len(set(re.findall(r'data-image="(/media/[^"]+)"', html))), 2)
