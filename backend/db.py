import json
import os
import threading
import uuid
from pathlib import Path
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

load_dotenv()

MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017')
DB_NAME = os.getenv('DB_NAME', 'ai_fullstack')


class InsertResult:
    """Minimal insert_one result matching PyMongo's interface."""

    def __init__(self, inserted_id):
        self.inserted_id = inserted_id


class UpdateResult:
    """Minimal update_one result matching PyMongo's interface."""

    def __init__(self, matched_count, modified_count):
        self.matched_count = matched_count
        self.modified_count = modified_count


class DeleteResult:
    """Minimal delete_one result matching PyMongo's interface."""

    def __init__(self, deleted_count):
        self.deleted_count = deleted_count


class LocalJsonCollection:
    """Thread-safe JSON-backed fallback collection when MongoDB is unavailable."""

    def __init__(self, storage_path: Path, name: str):
        self._path = storage_path
        self._name = name
        self._lock = threading.Lock()
        self._docs = self._load()

    def _load(self):
        if not self._path.exists():
            return []
        try:
            data = json.loads(self._path.read_text(encoding='utf-8'))
            return data.get(self._name, [])
        except (OSError, json.JSONDecodeError):
            return []

    def _save(self):
        data = {}
        if self._path.exists():
            try:
                data = json.loads(self._path.read_text(encoding='utf-8'))
            except (OSError, json.JSONDecodeError):
                data = {}
        data[self._name] = self._docs
        self._path.write_text(json.dumps(data, indent=2), encoding='utf-8')

    @staticmethod
    def _matches(doc, query):
        if not query:
            return True
        for key, value in query.items():
            if str(doc.get(key)) != str(value):
                return False
        return True

    def insert_one(self, document: dict):
        with self._lock:
            doc = dict(document)
            doc.setdefault('_id', uuid.uuid4().hex[:24])
            self._docs.append(doc)
            self._save()
            return InsertResult(doc['_id'])

    def find(self, query=None, projection=None):
        with self._lock:
            results = [dict(d) for d in self._docs if self._matches(d, query or {})]
            if projection and projection.get('_id') == 0:
                for item in results:
                    item.pop('_id', None)
            return results

    def update_one(self, query: dict, update: dict):
        with self._lock:
            for doc in self._docs:
                if self._matches(doc, query):
                    if '$set' in update:
                        doc.update(update['$set'])
                    self._save()
                    return UpdateResult(1, 1)
            return UpdateResult(0, 0)

    def delete_one(self, query: dict):
        with self._lock:
            for idx, doc in enumerate(self._docs):
                if self._matches(doc, query):
                    self._docs.pop(idx)
                    self._save()
                    return DeleteResult(1)
            return DeleteResult(0)

    def count_documents(self, query=None):
        return len(self.find(query or {}))


_client = None
_db = None
_using_mongodb = False
_fallback_collection = LocalJsonCollection(
    Path(__file__).resolve().parent / '.local_store.json',
    'predictions',
)


def init_db():
    """Initialize MongoDB connection; fall back to local JSON store if unreachable."""
    global _client, _db, _using_mongodb
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=1500)
        client.admin.command('ping')
        _client = client
        _db = client[DB_NAME]
        _using_mongodb = True
    except PyMongoError:
        _client = None
        _db = None
        _using_mongodb = False
    return _using_mongodb


def get_predictions_collection():
    """Return the active PyMongo predictions collection or local fallback."""
    if _using_mongodb and _db is not None:
        return _db['predictions']
    return _fallback_collection


def get_db_status():
    """Return current database mode and connection metadata."""
    return {
        'connected': _using_mongodb,
        'engine': 'mongodb' if _using_mongodb else 'local_json_fallback',
        'db_name': DB_NAME,
    }


init_db()
