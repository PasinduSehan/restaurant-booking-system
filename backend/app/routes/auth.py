from flask import Blueprint, request, jsonify
from app import db, bcrypt
from app.models import User
from flask_jwt_extended import create_access_token, get_jwt_identity
from datetime import datetime, timedelta
import logging
import json

logger = logging.getLogger(__name__)
auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        logger.info(f"Registration attempt: {data.get('email')}")
        
        # Check if user exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'message': 'User already exists'}), 400
        
        # Hash password
        hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
        
        # Create user
        user = User(
            name=data['name'],
            email=data['email'],
            password=hashed_password,
            role='customer'
        )
        
        db.session.add(user)
        db.session.commit()
        
        logger.info(f"User registered: {user.email}")
        return jsonify({'message': 'User created successfully'}), 201
    except Exception as e:
        logger.error(f"Registration error: {e}")
        return jsonify({'message': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        logger.info(f"Login attempt: {data.get('email')}")
        
        user = User.query.filter_by(email=data['email']).first()
        
        if not user or not bcrypt.check_password_hash(user.password, data['password']):
            logger.warning(f"Failed login for: {data.get('email')}")
            return jsonify({'message': 'Invalid credentials'}), 401
        
        # Create access token with user id as string (not object)
        # Convert user info to JSON string
        user_identity = json.dumps({
            'id': user.id,
            'role': user.role,
            'email': user.email
        })
        
        access_token = create_access_token(identity=user_identity)
        
        logger.info(f"User logged in: {user.email}")
        
        return jsonify({
            'access_token': access_token,
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'role': user.role
            }
        }), 200
    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({'message': str(e)}), 500