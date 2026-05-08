"""Tests for new features: photo attachments + admin email mock log."""
import os
import time
import requests
import subprocess
from conftest import BASE_URL


# 1x1 transparent PNG base64
_PNG_1x1 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
)
PHOTO_DATA_URL = f"data:image/png;base64,{_PNG_1x1}"


# ==================== Photos: create order with photos ====================

def test_create_order_with_photos(api_client):
    payload = {
        "name": "TEST_Photos",
        "phone": "11900000001",
        "location": "TEST_Loc photo",
        "category": "Hidraulica",
        "priority": "Media",
        "description": "TEST_with photos",
        "photos": [PHOTO_DATA_URL, PHOTO_DATA_URL],
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200, r.text
    body = r.json()
    assert "photos" in body
    assert isinstance(body["photos"], list)
    assert len(body["photos"]) == 2
    assert body["photos"][0] == PHOTO_DATA_URL


def test_create_order_truncates_photos_to_3(api_client):
    payload = {
        "name": "TEST_Photos5",
        "phone": "11900000002",
        "location": "TEST_Loc 5",
        "category": "Pintura",
        "priority": "Baixa",
        "description": "TEST_5 photos provided",
        "photos": [PHOTO_DATA_URL] * 5,
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200, r.text
    body = r.json()
    # Server must truncate to max 3
    assert len(body["photos"]) == 3


def test_create_order_no_photos_defaults_empty(api_client):
    payload = {
        "name": "TEST_NoPhotos",
        "phone": "11900000003",
        "location": "TEST_Loc",
        "category": "Outros",
        "priority": "Baixa",
        "description": "TEST_no photos",
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["photos"] == []


def test_track_order_returns_photos(api_client):
    payload = {
        "name": "TEST_TrackPhoto",
        "phone": "11900000004",
        "location": "TEST_Loc track",
        "category": "Eletrica",
        "priority": "Alta",
        "description": "TEST_track photos",
        "photos": [PHOTO_DATA_URL],
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200
    code = r.json()["tracking_code"]
    g = api_client.get(f"{BASE_URL}/api/orders/track/{code}")
    assert g.status_code == 200
    body = g.json()
    assert "photos" in body
    assert len(body["photos"]) == 1
    assert body["photos"][0].startswith("data:image/")


def test_get_order_admin_returns_photos(api_client, auth_headers):
    payload = {
        "name": "TEST_AdminPhoto",
        "phone": "11900000005",
        "location": "TEST_Loc admin",
        "category": "Limpeza",
        "priority": "Media",
        "description": "TEST_admin photos",
        "photos": [PHOTO_DATA_URL, PHOTO_DATA_URL],
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200
    oid = r.json()["id"]
    g = api_client.get(f"{BASE_URL}/api/orders/{oid}", headers=auth_headers)
    assert g.status_code == 200
    body = g.json()
    assert "photos" in body
    assert len(body["photos"]) == 2


# ==================== Email mock log line ====================

def test_email_mock_log_when_resend_key_empty(api_client):
    """Verify backend logs the [email-mock] line when RESEND_API_KEY is empty."""
    # Snapshot logs offset by creating a unique order
    payload = {
        "name": "TEST_EmailMock",
        "phone": "11900000006",
        "location": "TEST_Loc mock",
        "category": "TI / Informatica",
        "priority": "Urgente",
        "description": "TEST_email mock check",
    }
    r = api_client.post(f"{BASE_URL}/api/orders", json=payload)
    assert r.status_code == 200
    code = r.json()["tracking_code"]
    # Give the fire-and-forget task a moment
    time.sleep(1.5)
    # Search supervisor backend logs for the mock line containing this tracking_code
    try:
        out = subprocess.run(
            ["bash", "-lc", "tail -n 400 /var/log/supervisor/backend.*.log 2>/dev/null | grep -F '[email-mock]' || true"],
            capture_output=True, text=True, timeout=10,
        ).stdout
    except Exception:
        out = ""
    assert "[email-mock]" in out, f"Expected [email-mock] log line; recent log tail: {out[-500:]}"
    assert code in out, f"Expected tracking_code {code} in mock log; got: {out[-500:]}"
