"""Configuration gunicorn, chargée automatiquement par `gunicorn wsgi:app`."""

import os

from dotenv import load_dotenv

load_dotenv()

bind = f"0.0.0.0:{os.getenv('PORT', '5000')}"
workers = int(os.getenv("WEB_CONCURRENCY", "2"))
# L'app est créée une seule fois (dans le processus maître) avant le fork des
# workers : la création des tables SQLite ne se fait donc qu'une fois.
preload_app = True
accesslog = "-"
errorlog = "-"
