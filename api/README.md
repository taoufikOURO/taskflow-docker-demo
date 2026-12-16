# API Todolist (Flask + SQLite)

API REST de gestion de tâches avec authentification JWT. Chaque utilisateur ne voit et ne modifie que ses propres tâches.

## Structure

```
api/
├── app/
│   ├── __init__.py     # create_app() : app factory, CORS, blueprints, création des tables
│   ├── extensions.py   # db (SQLAlchemy), jwt (JWTManager)
│   ├── models.py       # User, Task
│   ├── auth.py         # blueprint /api/auth
│   ├── tasks.py        # blueprint /api/tasks
│   ├── errors.py       # erreurs JSON {"error": "..."}
│   └── validation.py
├── tests/              # tests pytest
├── config.py           # configuration lue depuis .env
├── wsgi.py             # point d'entrée (gunicorn wsgi:app)
├── gunicorn.conf.py    # bind 0.0.0.0:$PORT, workers
├── requirements.txt    # dépendances d'exécution
└── requirements-dev.txt  # + pytest
```

## Installation

```bash
python -m venv .venv
# Windows : .venv\Scripts\activate    |    Linux/macOS : source .venv/bin/activate
pip install -r requirements-dev.txt     # ou requirements.txt sans les tests
cp .env.example .env                    # puis remplir SECRET_KEY et JWT_SECRET_KEY
python -c "import secrets; print(secrets.token_hex(32))"   # pour générer un secret
```

Variables du `.env` :

| Variable                           | Rôle                                                              | Défaut                                              |
| ---------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------- |
| `SECRET_KEY`                     | clé secrète Flask                                                | **obligatoire**                                |
| `JWT_SECRET_KEY`                 | clé de signature des JWT                                          | **obligatoire**                                |
| `JWT_ACCESS_TOKEN_EXPIRES_HOURS` | durée de validité d'un token                                     | `24`                                               |
| `DATABASE_URL`                   | URL SQLAlchemy                                                     | `sqlite:///todo.db` (fichier `instance/todo.db`) |
| `CORS_ORIGINS`                   | origines autorisées, séparées par des virgules (`*` = toutes) | `http://localhost:5173`                            |
| `PORT`                           | port d'écoute (sur `0.0.0.0`)                                   | `5000`                                             |
| `FLASK_DEBUG`                    | mode debug du serveur de dev                                       | `0`                                                |

Les tables sont créées automatiquement au démarrage. Les variables déjà présentes dans l'environnement (ex. : `docker run -e ...`) sont prioritaires sur le `.env`.

## Lancement

```bash
python wsgi.py              # dev : http://localhost:5000
gunicorn wsgi:app           # production (Linux/Docker), lit gunicorn.conf.py
pytest                      # tests
```

## Routes

Toutes les réponses sont en JSON. Les erreurs ont la forme `{"error": "message"}` : 400 (entrée invalide), 401 (non authentifié ou identifiants incorrects), 404 (introuvable), 409 (username déjà pris).

| Méthode | Route                  | Auth | Description                                        |
| -------- | ---------------------- | ---- | -------------------------------------------------- |
| GET      | `/api/health`        |      | état de l'API                                     |
| POST     | `/api/auth/register` |      | inscription : `name`, `username`, `password` |
| POST     | `/api/auth/login`    |      | connexion : `username`, `password`             |
| GET      | `/api/auth/me`       | JWT  | utilisateur connecté                              |
| GET      | `/api/tasks`         | JWT  | liste des tâches (les plus récentes d'abord)     |
| POST     | `/api/tasks`         | JWT  | créer une tâche                                  |
| PATCH    | `/api/tasks/<id>`    | JWT  | modifier une partie des champs                     |
| DELETE   | `/api/tasks/<id>`    | JWT  | supprimer (réponse 204, sans corps)               |

Règles de validation :

- `username` : 3 à 50 caractères parmi lettres, chiffres, `.`, `_`, `-`. Il est mis en minuscules, donc `Alice` et `alice` sont le même compte.
- `password` : 8 à 128 caractères.
- Tâche : `title` (obligatoire, 200 caractères max), `description` (texte ou `null`), `completed` (booléen, `false` par défaut), `priority` (`low`, `medium` ou `high` ; `medium` par défaut), `due_date` (`AAAA-MM-JJ` ou `null`).

### Exemples curl

```bash
API=http://localhost:5000/api

curl $API/health
# {"status":"ok"}

curl -X POST $API/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Alice","username":"alice","password":"password123"}'
# 201 {"access_token":"eyJ...","user":{"id":1,"name":"Alice","username":"alice","created_at":"..."}}

curl -X POST $API/auth/login -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}'
# 200 {"access_token":"eyJ...","user":{...}}

TOKEN=eyJ...   # access_token reçu ci-dessus

curl $API/auth/me -H "Authorization: Bearer $TOKEN"
# {"user":{"id":1,"name":"Alice","username":"alice","created_at":"..."}}

curl -X POST $API/tasks -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Reviser Docker","description":"Volumes","priority":"high","due_date":"2027-01-15"}'
# 201 {"task":{"id":1,"title":"Reviser Docker","description":"Volumes","completed":false,
#      "priority":"high","due_date":"2027-01-15","created_at":"...Z","updated_at":"...Z"}}

curl $API/tasks -H "Authorization: Bearer $TOKEN"
# {"tasks":[{...}]}

curl -X PATCH $API/tasks/1 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"completed":true}'
# {"task":{..., "completed":true, ...}}

curl -X DELETE $API/tasks/1 -H "Authorization: Bearer $TOKEN"
# 204
```

> Sous Windows (Git Bash ou PowerShell), curl peut envoyer les caractères accentués passés avec `-d` dans un autre encodage que l'UTF-8, et l'API répond alors 400. Pour envoyer des accents, mettez le JSON dans un fichier UTF-8 et utilisez `--data-binary @tache.json`.
