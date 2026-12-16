"""Configuration de l'application, lue depuis les variables d'environnement.

Le fichier .env (à côté de ce fichier) est chargé au démarrage. Les variables
déjà définies dans l'environnement (ex. : passées par Docker) sont prioritaires.
"""

import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _split_csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


class Config:
    # Secrets : obligatoires, l'application refuse de démarrer sans eux.
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        hours=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_HOURS", "24"))
    )

    # Un chemin SQLite relatif (sqlite:///todo.db) est placé dans le dossier instance/.
    # Un chemin absolu s'écrit avec 4 slashs : sqlite:////data/todo.db
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///todo.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Origines autorisées, séparées par des virgules ("*" pour toutes).
    CORS_ORIGINS = _split_csv(os.getenv("CORS_ORIGINS", "http://localhost:5173"))

    PORT = int(os.getenv("PORT", "5000"))
    DEBUG = os.getenv("FLASK_DEBUG", "0").lower() in ("1", "true", "yes")

    MAX_CONTENT_LENGTH = 1024 * 1024  # 1 Mo par requête
