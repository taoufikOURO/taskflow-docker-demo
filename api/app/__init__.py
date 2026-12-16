"""Application factory de l'API todolist."""

import os

from flask import Flask
from flask_cors import CORS
from sqlalchemy.engine import make_url

from config import Config

from .auth import auth_bp
from .errors import register_error_handlers
from .extensions import db, jwt
from .tasks import tasks_bp

REQUIRED_SETTINGS = ("SECRET_KEY", "JWT_SECRET_KEY")


def create_app(overrides: dict | None = None) -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config)
    if overrides:
        app.config.update(overrides)

    missing = [key for key in REQUIRED_SETTINGS if not app.config.get(key)]
    if missing:
        raise RuntimeError(
            f"Variable(s) d'environnement manquante(s) : {', '.join(missing)} "
            "(copiez .env.example vers .env et renseignez-les)"
        )

    app.json.sort_keys = False
    app.json.ensure_ascii = False

    _ensure_sqlite_directory(app.config["SQLALCHEMY_DATABASE_URI"])
    db.init_app(app)
    jwt.init_app(app)

    origins = app.config["CORS_ORIGINS"]
    CORS(app, resources={r"/api/*": {"origins": "*" if "*" in origins else origins}})

    register_error_handlers(app)
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(tasks_bp, url_prefix="/api/tasks")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    # Création automatique des tables au démarrage.
    with app.app_context():
        from . import models  # noqa: F401  (enregistre les modèles)

        db.create_all()

    return app


def _ensure_sqlite_directory(uri: str) -> None:
    """Crée le dossier parent d'une base SQLite donnée par un chemin absolu.

    Les chemins relatifs sont gérés par Flask-SQLAlchemy (dossier instance/).
    """
    url = make_url(uri)
    if url.get_backend_name() == "sqlite" and url.database and os.path.isabs(url.database):
        os.makedirs(os.path.dirname(url.database), exist_ok=True)
