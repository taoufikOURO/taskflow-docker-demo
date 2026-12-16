"""Point d'entrée WSGI.

Production : gunicorn wsgi:app        (configuration dans gunicorn.conf.py)
Dev        : python wsgi.py
"""

from app import create_app

app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=app.config["PORT"], debug=app.config["DEBUG"])
