import os
from pathlib import Path
from fastapi.testclient import TestClient

os.environ.setdefault("SAFE_ISB_TOKEN", "test-token")
from app.main import app
from app.kb import get_kb, DATA

client = TestClient(app)
H = {"x-safe-token": os.environ["SAFE_ISB_TOKEN"]}

def teardown_module(_m=None):
    get_kb().load_contacts(DATA / "contacts.json")

def test_contacts_import_ok():
    body = {
        "agency_note": "test",
        "stale_after_days": 90,
        "entries": [
            {"id": "nccia_helpline", "name": "NCCIA", "type": "agency", "phone": "1799",
             "email": None, "url": None, "enabled": True, "last_verified": None, "verified": False}
        ],
        "groups": {"NCCIA": ["nccia_helpline"], "EMERGENCY": [], "DRF": [], "CHILD": []},
    }
    r = client.post("/contacts/import", json=body, headers=H)
    assert r.status_code == 200 and r.json()["ok"] is True
    c = client.get("/contacts", headers=H)
    assert any(e["id"] == "nccia_helpline" for e in c.json()["entries"])
    get_kb().load_contacts(DATA / "contacts.json")

def test_contacts_import_rejects_bad():
    r = client.post("/contacts/import", json={"entries": []}, headers=H)
    assert r.status_code == 400

def test_platforms_endpoint():
    r = client.get("/platforms", headers=H)
    assert r.status_code == 200
    assert "platforms" in r.json()
    assert len(r.json()["platforms"]) >= 1
