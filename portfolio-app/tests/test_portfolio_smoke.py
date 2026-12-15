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
            for element in ('sr-recruiter', 'hr-insight', 'quickPanel', 'studio3d'):
                self.assertIn(f'id="{element}"', html)
            self.assertIn('<html lang="bn">', client.get('/?lang=bn').get_data(as_text=True))
            dashboard = client.get('/static/hr_insight/dashboard.png')
            self.assertEqual(dashboard.mimetype, 'image/png')
            self.assertTrue(dashboard.data.startswith(b'\x89PNG\r\n\x1a\n'))
            dashboard.close()
            token = re.search(r'name="csrf_token" value="([^"]+)"', html).group(1)
            response = client.post('/contact', data={
                'csrf_token': token, 'ts': str(time.time() - 5),
                'name': 'Test Visitor', 'email': 'visitor@example.test', 'message': 'Test message',
            })
            self.assertEqual(response.status_code, 200)
            self.assertTrue(response.json['ok'])
            self.assertEqual(client.post('/contact', data={}).status_code, 400)
            with app.app_context():
                self.assertEqual(get_db().execute('SELECT COUNT(*) FROM messages').fetchone()[0], 1)
