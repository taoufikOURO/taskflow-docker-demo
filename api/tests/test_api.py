from conftest import register


# --- Health / erreurs génériques ---------------------------------------------

def test_health(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.get_json() == {"status": "ok"}


def test_unknown_route_returns_json_404(client):
    resp = client.get("/api/nope")
    assert resp.status_code == 404
    assert "error" in resp.get_json()


def test_wrong_method_returns_json_405(client):
    resp = client.delete("/api/health")
    assert resp.status_code == 405
    assert "error" in resp.get_json()


def test_cors_allowed_origin(client):
    resp = client.options(
        "/api/tasks",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Authorization, Content-Type",
        },
    )
    assert resp.headers.get("Access-Control-Allow-Origin") == "http://localhost:5173"


def test_cors_unknown_origin_rejected(client):
    resp = client.get("/api/health", headers={"Origin": "http://evil.example"})
    assert "Access-Control-Allow-Origin" not in resp.headers


# --- Auth ------------------------------------------------------------------

def test_register_success(client):
    resp = register(client, "Alice")
    assert resp.status_code == 201
    body = resp.get_json()
    assert body["access_token"]
    assert body["user"]["username"] == "alice"  # normalisé en minuscules
    assert body["user"]["name"] == "Alice"
    assert "password" not in body["user"] and "password_hash" not in body["user"]


def test_register_password_is_hashed(app, client):
    register(client)
    from app.models import User

    with app.app_context():
        user = User.query.filter_by(username="alice").one()
        assert user.password_hash != "password123"
        assert user.check_password("password123")


def test_register_duplicate_username_409(client):
    register(client, "alice")
    resp = register(client, "ALICE")
    assert resp.status_code == 409
    assert resp.get_json()["error"]


def test_register_validation_400(client):
    cases = [
        {},
        {"name": "A", "username": "al", "password": "password123"},  # username trop court
        {"name": "A", "username": "al ice", "password": "password123"},  # caractère invalide
        {"name": "A", "username": "alice", "password": "short"},  # mot de passe trop court
        {"name": "  ", "username": "alice", "password": "password123"},  # nom vide
        {"name": 42, "username": "alice", "password": "password123"},  # type invalide
    ]
    for payload in cases:
        resp = client.post("/api/auth/register", json=payload)
        assert resp.status_code == 400, payload
        assert "error" in resp.get_json()


def test_register_non_json_body_400(client):
    resp = client.post("/api/auth/register", data="pas du json", content_type="text/plain")
    assert resp.status_code == 400
    resp = client.post("/api/auth/register", json=["liste"])
    assert resp.status_code == 400


def test_login_success_and_me(client):
    register(client)
    resp = client.post("/api/auth/login", json={"username": "Alice", "password": "password123"})
    assert resp.status_code == 200
    token = resp.get_json()["access_token"]

    resp = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert resp.get_json()["user"]["username"] == "alice"


def test_login_wrong_password_401(client):
    register(client)
    resp = client.post("/api/auth/login", json={"username": "alice", "password": "wrongpass1"})
    assert resp.status_code == 401
    assert resp.get_json()["error"]


def test_login_unknown_user_401(client):
    resp = client.post("/api/auth/login", json={"username": "ghost", "password": "password123"})
    assert resp.status_code == 401


def test_login_missing_fields_400(client):
    resp = client.post("/api/auth/login", json={"username": "alice"})
    assert resp.status_code == 400


def test_me_without_token_401(client):
    resp = client.get("/api/auth/me")
    assert resp.status_code == 401
    assert "error" in resp.get_json()


def test_me_with_invalid_token_401(client):
    resp = client.get("/api/auth/me", headers={"Authorization": "Bearer abc.def.ghi"})
    assert resp.status_code == 401
    assert "error" in resp.get_json()


def test_token_signed_with_other_key_401(app, client):
    import jwt as pyjwt

    forged = pyjwt.encode({"sub": "1", "type": "access"}, "another-key-of-at-least-32-bytes!!", algorithm="HS256")
    resp = client.get("/api/auth/me", headers={"Authorization": f"Bearer {forged}"})
    assert resp.status_code == 401


# --- Tâches ----------------------------------------------------------------

def test_tasks_require_auth(client):
    assert client.get("/api/tasks").status_code == 401
    assert client.post("/api/tasks", json={"title": "x"}).status_code == 401
    assert client.patch("/api/tasks/1", json={"title": "x"}).status_code == 401
    assert client.delete("/api/tasks/1").status_code == 401


def test_task_crud(client, alice):
    resp = client.get("/api/tasks", headers=alice)
    assert resp.status_code == 200
    assert resp.get_json() == {"tasks": []}

    resp = client.post("/api/tasks", headers=alice, json={"title": "  Acheter du pain  "})
    assert resp.status_code == 201
    task = resp.get_json()["task"]
    assert task["title"] == "Acheter du pain"
    assert task["description"] is None
    assert task["completed"] is False
    assert task["priority"] == "medium"
    assert task["due_date"] is None
    assert task["created_at"].endswith("Z") and task["updated_at"].endswith("Z")

    resp = client.post(
        "/api/tasks",
        headers=alice,
        json={
            "title": "Réviser Docker",
            "description": "Chapitre réseaux",
            "priority": "high",
            "due_date": "2027-01-15",
            "completed": False,
        },
    )
    assert resp.status_code == 201
    task2 = resp.get_json()["task"]
    assert task2["priority"] == "high" and task2["due_date"] == "2027-01-15"

    resp = client.get("/api/tasks", headers=alice)
    assert [t["id"] for t in resp.get_json()["tasks"]] == [task2["id"], task["id"]]

    resp = client.patch(f"/api/tasks/{task['id']}", headers=alice, json={"completed": True, "priority": "low"})
    assert resp.status_code == 200
    updated = resp.get_json()["task"]
    assert updated["completed"] is True and updated["priority"] == "low"
    assert updated["title"] == "Acheter du pain"  # inchangé

    resp = client.patch(f"/api/tasks/{task2['id']}", headers=alice, json={"due_date": None, "description": ""})
    assert resp.status_code == 200
    assert resp.get_json()["task"]["due_date"] is None
    assert resp.get_json()["task"]["description"] is None

    resp = client.delete(f"/api/tasks/{task['id']}", headers=alice)
    assert resp.status_code == 204
    assert resp.data == b""

    resp = client.get("/api/tasks", headers=alice)
    assert [t["id"] for t in resp.get_json()["tasks"]] == [task2["id"]]


def test_create_task_validation_400(client, alice):
    cases = [
        {},
        {"title": ""},
        {"title": "   "},
        {"title": 123},
        {"title": "x" * 201},
        {"title": "ok", "priority": "urgent"},
        {"title": "ok", "completed": "yes"},
        {"title": "ok", "completed": 1},
        {"title": "ok", "due_date": "15/01/2027"},
        {"title": "ok", "due_date": "2027-02-30"},
        {"title": "ok", "due_date": 20270115},
        {"title": "ok", "description": ["a"]},
    ]
    for payload in cases:
        resp = client.post("/api/tasks", headers=alice, json=payload)
        assert resp.status_code == 400, payload
        assert "error" in resp.get_json()


def test_patch_validation_400(client, alice):
    task_id = client.post("/api/tasks", headers=alice, json={"title": "t"}).get_json()["task"]["id"]
    for payload in ({}, {"unknown": 1}, {"title": ""}, {"priority": "x"}, {"completed": None}):
        resp = client.patch(f"/api/tasks/{task_id}", headers=alice, json=payload)
        assert resp.status_code == 400, payload


def test_missing_task_404(client, alice):
    assert client.patch("/api/tasks/999", headers=alice, json={"title": "x"}).status_code == 404
    assert client.delete("/api/tasks/999", headers=alice).status_code == 404
    assert client.delete("/api/tasks/abc", headers=alice).status_code == 404


def test_users_are_isolated(client, alice, bob):
    alice_task = client.post("/api/tasks", headers=alice, json={"title": "secret alice"}).get_json()["task"]
    client.post("/api/tasks", headers=bob, json={"title": "tâche bob"})

    # Bob ne voit que ses tâches
    bob_tasks = client.get("/api/tasks", headers=bob).get_json()["tasks"]
    assert [t["title"] for t in bob_tasks] == ["tâche bob"]

    # Bob ne peut ni modifier ni supprimer la tâche d'Alice (404, existence non révélée)
    resp = client.patch(f"/api/tasks/{alice_task['id']}", headers=bob, json={"title": "piraté"})
    assert resp.status_code == 404
    resp = client.delete(f"/api/tasks/{alice_task['id']}", headers=bob)
    assert resp.status_code == 404

    # La tâche d'Alice est intacte
    alice_tasks = client.get("/api/tasks", headers=alice).get_json()["tasks"]
    assert [t["title"] for t in alice_tasks] == ["secret alice"]


def test_missing_secrets_refuse_to_start():
    import pytest

    from app import create_app

    with pytest.raises(RuntimeError):
        create_app({"SQLALCHEMY_DATABASE_URI": "sqlite://", "JWT_SECRET_KEY": None})
