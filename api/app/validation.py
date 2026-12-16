"""Petits utilitaires de validation des entrées JSON."""

from flask import request

from .errors import APIError


def get_json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None:
        raise APIError(
            "Corps JSON absent ou invalide (en-tête Content-Type: application/json et encodage UTF-8 requis)"
        )
    if not isinstance(data, dict):
        raise APIError("Le corps de la requête doit être un objet JSON")
    return data


def string_field(data: dict, field: str, *, max_length: int, min_length: int = 1) -> str:
    """Champ texte obligatoire, espaces de début et de fin retirés."""
    value = data.get(field)
    if value is None:
        raise APIError(f"Le champ '{field}' est obligatoire")
    if not isinstance(value, str):
        raise APIError(f"Le champ '{field}' doit être une chaîne de caractères")
    value = value.strip()
    if len(value) < min_length:
        if min_length == 1:
            raise APIError(f"Le champ '{field}' ne peut pas être vide")
        raise APIError(f"Le champ '{field}' doit contenir au moins {min_length} caractères")
    if len(value) > max_length:
        raise APIError(f"Le champ '{field}' ne doit pas dépasser {max_length} caractères")
    return value
