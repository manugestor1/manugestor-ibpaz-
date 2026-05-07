import os
import time
import pytest
import requests
from pymongo import MongoClient
from datetime import datetime, timezone, timedelta

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://stock-admin-7.preview.emergentagent.com").rstrip("/")
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "test_database")


@pytest.fixture(scope="session")
def base_url():
    return BASE_URL


@pytest.fixture(scope="session")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token():
    """Create a test admin session directly in MongoDB."""
    client = MongoClient(MONGO_URL)
    db = client[DB_NAME]
    user_id = f"TEST_user_{int(time.time())}"
    token = f"TEST_session_{int(time.time())}"
    db.users.insert_one({
        "user_id": user_id,
        "email": "TEST_admin@ibpaz.test",
        "name": "Admin Teste",
        "picture": None,
        "created_at": datetime.now(timezone.utc),
    })
    db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    })
    yield token
    # cleanup
    db.user_sessions.delete_one({"session_token": token})
    db.users.delete_one({"user_id": user_id})
    client.close()


@pytest.fixture(scope="session")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}
