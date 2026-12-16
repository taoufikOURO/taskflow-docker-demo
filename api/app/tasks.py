"""Blueprint des tâches. Chaque requête est limitée aux tâches de l'utilisateur connecté."""

from datetime import datetime

from flask import Blueprint, jsonify
from flask_jwt_extended import current_user, jwt_required

from .errors import APIError
from .extensions import db
from .models import PRIORITIES, Task
from .validation import get_json_body, string_field

tasks_bp = Blueprint("tasks", __name__)

TITLE_MAX = 200
DESCRIPTION_MAX = 2000


@tasks_bp.before_request
@jwt_required()
def _require_auth():
    """Toutes les routes du blueprint exigent un JWT valide."""


def _get_own_task(task_id: int) -> Task:
    # Filtrer sur user_id : la tâche d'un autre utilisateur répond 404, comme si elle n'existait pas.
    task = db.session.scalar(db.select(Task).filter_by(id=task_id, user_id=current_user.id))
    if task is None:
        raise APIError("Tâche introuvable", 404)
    return task


def _parse_task_fields(data: dict, *, partial: bool) -> dict:
    fields = {}

    if "title" in data or not partial:
        fields["title"] = string_field(data, "title", max_length=TITLE_MAX)

    if "description" in data:
        value = data["description"]
        if value is not None:
            if not isinstance(value, str):
                raise APIError("Le champ 'description' doit être une chaîne de caractères ou null")
            value = value.strip()
            if len(value) > DESCRIPTION_MAX:
                raise APIError(f"Le champ 'description' ne doit pas dépasser {DESCRIPTION_MAX} caractères")
        fields["description"] = value or None

    if "completed" in data:
        if not isinstance(data["completed"], bool):
            raise APIError("Le champ 'completed' doit être un booléen (true ou false)")
        fields["completed"] = data["completed"]

    if "priority" in data:
        if data["priority"] not in PRIORITIES:
            raise APIError(f"Le champ 'priority' doit valoir {', '.join(PRIORITIES)}")
        fields["priority"] = data["priority"]

    if "due_date" in data:
        value = data["due_date"]
        if value is not None:
            try:
                value = datetime.strptime(value, "%Y-%m-%d").date()
            except (TypeError, ValueError):
                raise APIError("Le champ 'due_date' doit être une date au format AAAA-MM-JJ ou null")
        fields["due_date"] = value

    return fields


@tasks_bp.get("")
def list_tasks():
    tasks = db.session.scalars(
        db.select(Task)
        .filter_by(user_id=current_user.id)
        .order_by(Task.created_at.desc(), Task.id.desc())
    ).all()
    return jsonify(tasks=[task.to_dict() for task in tasks])


@tasks_bp.post("")
def create_task():
    fields = _parse_task_fields(get_json_body(), partial=False)
    task = Task(user_id=current_user.id, **fields)
    db.session.add(task)
    db.session.commit()
    return jsonify(task=task.to_dict()), 201


@tasks_bp.patch("/<int:task_id>")
def update_task(task_id: int):
    task = _get_own_task(task_id)
    fields = _parse_task_fields(get_json_body(), partial=True)
    if not fields:
        raise APIError(
            "Aucun champ à modifier (title, description, completed, priority, due_date)"
        )
    for name, value in fields.items():
        setattr(task, name, value)
    db.session.commit()
    return jsonify(task=task.to_dict())


@tasks_bp.delete("/<int:task_id>")
def delete_task(task_id: int):
    task = _get_own_task(task_id)
    db.session.delete(task)
    db.session.commit()
    return "", 204
