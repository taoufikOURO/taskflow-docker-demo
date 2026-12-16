import pytest

from app import create_app
from app.extensions import db


@pytest.fixture
def app():
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite://",  # base en mémoire, isolée par test
            "SECRET_KEY": "test-secret-key",
            "JWT_SECRET_KEY": "test-jwt-secret-key-at-least-32-bytes-long",
            "CORS_ORIGINS": ["http://localhost:5173"],
        }
    )
    yield app
    with app.app_context():
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


def register(client, username="alice", password="password123", name="Alice"):
    return client.post(
        "/api/auth/register", json={"name": name, "username": username, "password": password}
    )


def auth_header(client, username="alice", password="password123"):
    resp = client.post("/api/auth/login", json={"username": username, "password": password})
    assert resp.status_code == 200, resp.get_json()
    return {"Authorization": f"Bearer {resp.get_json()['access_token']}"}


@pytest.fixture
def alice(client):
    register(client, "alice")
    return auth_header(client, "alice")


@pytest.fixture
def bob(client):
    register(client, "bob", name="Bob")
    return auth_header(client, "bob")
