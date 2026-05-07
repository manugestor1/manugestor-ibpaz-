import pytest
import requests
from conftest import BASE_URL


# ==================== Auth tests ====================

def test_auth_me_no_token(api_client):
    r = api_client.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 401


def test_auth_me_invalid_token(api_client):
    r = api_client.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": "Bearer invalid_token_xxx"})
    assert r.status_code == 401


def test_auth_me_valid(api_client, auth_headers):
    r = api_client.get(f"{BASE_URL}/api/auth/me", headers=auth_headers)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["email"] == "TEST_admin@ibpaz.test"
    assert body["name"] == "Admin Teste"
    assert "session_token" in body


def test_auth_google_session_invalid(api_client):
    r = api_client.post(f"{BASE_URL}/api/auth/google/session", json={"session_id": "TEST_bogus_xyz"})
    assert r.status_code == 401


def test_auth_logout(api_client, auth_headers):
    # Create a fresh ephemeral session for logout test by inserting one
    from pymongo import MongoClient
    import os, time
    from datetime import datetime, timezone, timedelta
    cli = MongoClient(os.environ.get("MONGO_URL", "mongodb://localhost:27017"))
    db = cli[os.environ.get("DB_NAME", "test_database")]
    token = f"TEST_logout_{int(time.time()*1000)}"
    db.user_sessions.insert_one({
        "user_id": "TEST_user_logout",
        "session_token": token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=1),
        "created_at": datetime.now(timezone.utc),
    })
    db.users.insert_one({
        "user_id": "TEST_user_logout", "email": "TEST_logout@x.com",
        "name": "L", "picture": None, "created_at": datetime.now(timezone.utc),
    })
    r = api_client.post(f"{BASE_URL}/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    # session should be deleted
    assert db.user_sessions.find_one({"session_token": token}) is None
    db.users.delete_one({"user_id": "TEST_user_logout"})
    cli.close()


# ==================== Public Order tests ====================

@pytest.fixture(scope="module")
def created_order(api_client):
    payload = {
        "name": "TEST_João",
        "phone": "11999998888",
        "location": "TEST_Sala 1",
        "category": "Eletrica",
        "priority": "Alta",
        "description": "TEST_Lampada queimada",
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200, r.text
    return r.json()


def test_create_order_defaults(created_order):
    assert created_order["status"] == "pendente"
    assert created_order["tracking_code"].startswith("MG-")
    assert created_order["category"] == "Eletrica"
    assert created_order["priority"] == "Alta"
    assert "id" in created_order
    assert created_order["comments"] == []
    assert created_order["technician"] is None


def test_track_order_public(api_client, created_order):
    code = created_order["tracking_code"]
    r = api_client.get(f"{BASE_URL}/api/orders/track/{code}")
    assert r.status_code == 200
    body = r.json()
    assert body["id"] == created_order["id"]
    assert body["name"] == "TEST_João"


def test_track_order_not_found(api_client):
    r = api_client.get(f"{BASE_URL}/api/orders/track/MG-NOTEXIST")
    assert r.status_code == 404


def test_create_order_invalid_category(api_client):
    payload = {
        "name": "TEST_x", "phone": "1", "location": "x",
        "category": "InvalidCat", "priority": "Alta", "description": "x",
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 422


# ==================== Admin Order tests ====================

def test_list_orders_no_auth(api_client):
    r = api_client.get(f"{BASE_URL}/api/orders")
    assert r.status_code == 401


def test_list_orders_with_auth(api_client, auth_headers, created_order):
    r = api_client.get(f"{BASE_URL}/api/orders", headers=auth_headers)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert any(o["id"] == created_order["id"] for o in data)


def test_list_orders_filter(api_client, auth_headers, created_order):
    r = api_client.get(f"{BASE_URL}/api/orders?status=pendente", headers=auth_headers)
    assert r.status_code == 200
    data = r.json()
    assert all(o["status"] == "pendente" for o in data)


def test_status_transitions(api_client, auth_headers, created_order):
    oid = created_order["id"]
    # pendente -> em_andamento
    r = api_client.patch(f"{BASE_URL}/api/orders/{oid}", headers=auth_headers,
                         json={"status": "em_andamento", "technician": "Tech1", "comment": "TEST_starting"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["status"] == "em_andamento"
    assert body["technician"] == "Tech1"
    assert len(body["comments"]) == 1
    assert body["comments"][0]["text"] == "TEST_starting"
    # GET to verify persistence
    g = api_client.get(f"{BASE_URL}/api/orders/{oid}", headers=auth_headers)
    assert g.status_code == 200
    assert g.json()["status"] == "em_andamento"

    # em_andamento -> concluida
    r2 = api_client.patch(f"{BASE_URL}/api/orders/{oid}", headers=auth_headers, json={"status": "concluida"})
    assert r2.status_code == 200
    assert r2.json()["status"] == "concluida"


def test_dashboard_stats_no_auth(api_client):
    r = api_client.get(f"{BASE_URL}/api/dashboard/stats")
    assert r.status_code == 401


def test_dashboard_stats(api_client, auth_headers):
    r = api_client.get(f"{BASE_URL}/api/dashboard/stats", headers=auth_headers)
    assert r.status_code == 200
    body = r.json()
    for key in ["total", "pendente", "em_andamento", "concluida", "cancelada"]:
        assert key in body
        assert isinstance(body[key], int)
    assert body["total"] >= body["pendente"] + body["em_andamento"] + body["concluida"] + body["cancelada"]
