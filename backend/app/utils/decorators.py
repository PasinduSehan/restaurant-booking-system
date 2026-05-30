from functools import wraps
import json
from flask import jsonify
from flask_jwt_extended import get_jwt_identity

def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        current_user = get_jwt_identity()
        if isinstance(current_user, str):
            try:
                current_user = json.loads(current_user)
            except ValueError:
                current_user = {}

        if not current_user or current_user.get('role') != 'admin':
            return jsonify({'message': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper

