import unittest
from io import BytesIO
from pathlib import Path
from PIL import Image

from app import create_app


class ApiTestCase(unittest.TestCase):
    """Verify REST endpoints, validation, Pillow classification, and CRUD."""

    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()
        self.created_ids = []

    def tearDown(self):
        for item_id in self.created_ids:
            self.client.delete(f'/api/predictions/{item_id}')
        local_store = Path(__file__).resolve().parent / '.local_store.json'
        if local_store.exists():
            local_store.unlink()

    def test_health(self):
        res = self.client.get('/api/health')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data['status'], 'ok')

    def test_sentiment_and_validation(self):
        bad = self.client.post('/api/sentiment', json={'text': '   '})
        self.assertEqual(bad.status_code, 400)

        res = self.client.post(
            '/api/sentiment',
            json={'text': 'The application is super fast and easy to use!'},
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.created_ids.append(data['id'])
        self.assertEqual(data['label'], 'positive')
        self.assertIn('score', data)

    def test_image_classification_and_validation(self):
        bad = self.client.post(
            '/api/classify',
            data={'image': (BytesIO(b'not-an-image'), 'bad.png')},
            content_type='multipart/form-data',
        )
        self.assertEqual(bad.status_code, 400)

        buf = BytesIO()
        Image.new('RGB', (64, 64), (30, 180, 40)).save(buf, format='PNG')
        buf.seek(0)
        res = self.client.post(
            '/api/classify',
            data={'image': (buf, 'leaf.png')},
            content_type='multipart/form-data',
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.created_ids.append(data['id'])
        self.assertEqual(data['label'], 'nature_or_foliage')
        self.assertIn('confidence', data)

    def test_predictions_crud_and_stats(self):
        create_res = self.client.post(
            '/api/predictions',
            json={'text': 'Manual record', 'label': 'neutral', 'score': 0.8},
        )
        self.assertEqual(create_res.status_code, 201)
        item_id = create_res.get_json()['id']
        self.created_ids.append(item_id)

        update_res = self.client.put(
            f'/api/predictions/{item_id}',
            json={'label': 'positive'},
        )
        self.assertEqual(update_res.status_code, 200)

        list_res = self.client.get('/api/predictions')
        self.assertEqual(list_res.status_code, 200)
        self.assertGreaterEqual(list_res.get_json()['total'], 1)

        stats_res = self.client.get('/api/stats')
        self.assertEqual(stats_res.status_code, 200)
        stats_data = stats_res.get_json()
        self.assertIn('labels', stats_data)
        self.assertIn('counts', stats_data)
        self.assertIn('runs', stats_data)


if __name__ == '__main__':
    unittest.main()
