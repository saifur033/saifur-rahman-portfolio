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
            os.environ['PORTFOLIO_DATA_DIR'] = directory
            from portfolio import create_app
            from portfolio.db import get_db

            app = create_app({'TESTING': True})
            self.assertEqual(Path(app.config['DATABASE']).parent, Path(directory))
            client = app.test_client()
            with app.app_context():
                db = get_db()
                db.execute('UPDATE profile SET data=? WHERE id=1',
                           (json.dumps({'name':'Test Profile','email':'owner@example.test'}),))
                db.commit()

            self.assertEqual(client.get('/health').json, {'status': 'ok'})
            page = client.get('/')
            self.assertEqual(page.status_code, 200)
            html = page.get_data(as_text=True)
            for anchor in ("work", "experience", "about", "ask", "contact"):
                self.assertIn(f'id="{anchor}"', html)
            self.assertIn("100+ CVs", html)
            self.assertIn("linkedin.com/in/saifurrahman019/", html)
            self.assertNotIn("mailto:", html)
            from unittest.mock import patch
            with patch.dict(os.environ, PORTFOLIO_ORIGIN="https://example.test"):
                self.assertIn(b'https://example.test/', client.get('/sitemap.xml').data)
                self.assertIn(b'rel="canonical"', client.get('/').data)

            # Exercise the original lobby renderer independently of the new home.
            from portfolio.routes import render_portfolio
            with app.test_request_context('/'):
                html = render_portfolio()
            for element in ('sr-recruiter', 'hr-insight', 'quickPanel', 'studio3d'):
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
            localized = client.get('/rooms/projects?lang=bn').get_data(as_text=True)
            self.assertIn('<html lang="bn">', localized)
            self.assertIn('3D লবিতে ফিরুন', localized)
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
