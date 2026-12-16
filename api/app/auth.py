"""Blueprint d'authentification : inscription, connexion, profil."""

import re

from flask import Blueprint, jsonify
from flask_jwt_extended import create_access_token, current_user, jwt_required
from sqlalchemy.exc import IntegrityError
from werkzeug.security import check_password_hash, generate_password_hash

from .errors import APIError
from .extensions import db, jwt
from .models import User
from .validation import get_json_body, string_field

auth_bp = Blueprint("auth", __name__)

USERNAME_RE = re.compile(r"[a-z0-9_.-]{3,50}")
PASSWORD_MIN, PASSWORD_MAX = 8, 128

# Hash factice : la connexion avec un username inconnu prend le même temps
# qu'avec un username existant (évite de deviner les comptes existants).
_DUMMY_HASH = generate_password_hash("timing-attack-protection")


@jwt.user_lookup_loader
def _load_user(_header, payload):
    try:
        return db.session.get(User, int(payload["sub"]))
    except (KeyError, TypeError, ValueError):
        return None


def _auth_response(user: User, status: int = 200):
    token = create_access_token(identity=str(user.id))
    return jsonify(access_token=token, user=user.to_dict()), status


def _find_user(username: str) -> User | None:
    return db.session.scalar(db.select(User).filter_by(username=username))


@auth_bp.post("/register")
def register():
    data = get_json_body()
    name = string_field(data, "name", max_length=100)
    username = string_field(data, "username", max_length=50).lower()
    if not USERNAME_RE.fullmatch(username):
        raise APIError(
            "Le champ 'username' doit contenir 3 à 50 caractères parmi : lettres, chiffres, '.', '_' et '-'"
        )

    password = data.get("password")
    if not isinstance(password, str) or not PASSWORD_MIN <= len(password) <= PASSWORD_MAX:
        raise APIError(
            f"Le champ 'password' doit contenir entre {PASSWORD_MIN} et {PASSWORD_MAX} caractères"
        )

    if _find_user(username) is not None:
        raise APIError("Ce nom d'utilisateur est déjà pris", 409)

    user = User(name=name, username=username)
    user.set_password(password)
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:  # inscription concurrente avec le même username
        db.session.rollback()
        raise APIError("Ce nom d'utilisateur est déjà pris", 409)

    return _auth_response(user, 201)


@auth_bp.post("/login")
def login():
    data = get_json_body()
    username = data.get("username")
    password = data.get("password")
    if not isinstance(username, str) or not username.strip() or not isinstance(password, str) or not password:
        raise APIError("Les champs 'username' et 'password' sont obligatoires")

    user = _find_user(username.strip().lower())
    if user is None:
        check_password_hash(_DUMMY_HASH, password)
        raise APIError("Nom d'utilisateur ou mot de passe incorrect", 401)
    if not user.check_password(password):
        raise APIError("Nom d'utilisateur ou mot de passe incorrect", 401)

    return _auth_response(user)


@auth_bp.get("/me")
@jwt_required()
def me():
    return jsonify(user=current_user.to_dict())
