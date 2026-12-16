"""Erreurs JSON homogènes : toutes les erreurs ont la forme {"error": "message"}."""

from flask import jsonify
from werkzeug.exceptions import HTTPException

from .extensions import jwt

HTTP_MESSAGES = {
    400: "Requête invalide",
    401: "Authentification requise",
    403: "Accès interdit",
    404: "Ressource introuvable",
    405: "Méthode non autorisée",
    413: "Corps de requête trop volumineux",
    415: "Type de contenu non supporté",
    429: "Trop de requêtes",
}


class APIError(Exception):
    """Erreur métier levée par les routes, convertie en réponse JSON."""

    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.message = message
        self.status = status


def error_response(message: str, status: int):
    return jsonify(error=message), status


def register_error_handlers(app) -> None:
    @app.errorhandler(APIError)
    def handle_api_error(err: APIError):
        return error_response(err.message, err.status)

    @app.errorhandler(HTTPException)
    def handle_http_error(err: HTTPException):
        return error_response(HTTP_MESSAGES.get(err.code, err.name), err.code)

    @app.errorhandler(Exception)
    def handle_unexpected_error(err: Exception):
        app.logger.exception("Erreur non gérée : %s", err)
        return error_response("Erreur interne du serveur", 500)


# --- Erreurs JWT : 401 + format JSON commun ---------------------------------

@jwt.unauthorized_loader
def _missing_token(_reason):
    return error_response("Token d'authentification manquant (en-tête Authorization: Bearer <token>)", 401)


@jwt.invalid_token_loader
def _invalid_token(_reason):
    return error_response("Token d'authentification invalide", 401)


@jwt.expired_token_loader
def _expired_token(_header, _payload):
    return error_response("Token d'authentification expiré", 401)


@jwt.user_lookup_error_loader
def _user_not_found(_header, _payload):
    return error_response("Utilisateur introuvable", 401)
