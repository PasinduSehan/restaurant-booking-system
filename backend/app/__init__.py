from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from datetime import timedelta
import os
import time
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

db = SQLAlchemy()
jwt = JWTManager()
bcrypt = Bcrypt()

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'mysql+pymysql://restaurant_user:restaurant_pass@db/restaurant_db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-key')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
    
    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)
    CORS(app, origins=['http://localhost:3000', 'http://frontend:3000'])
    
    # Register blueprints
    from app.routes import auth_bp, tables_bp, bookings_bp, admin_bp
    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(tables_bp, url_prefix='/api')
    app.register_blueprint(bookings_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/api')
    
    # Root endpoint
    @app.route('/')
    def index():
        return jsonify({
            'message': 'Restaurant Booking API is running!',
            'endpoints': {
                'auth': '/api/register, /api/login',
                'tables': '/api/tables',
                'bookings': '/api/book, /api/bookings/user',
                'admin': '/api/admin/dashboard, /api/admin/bookings'
            }
        }), 200
    
    @app.route('/health')
    def health():
        return jsonify({'status': 'healthy'}), 200
    
    # Initialize database with tables
    with app.app_context():
        try:
            # Import models here
            from app.models import User, Table, Reservation
            
            # Create all tables
            db.create_all()
            logger.info("Database tables created successfully")
            
            # Check if tables exist and seed data
            if Table.query.count() == 0:
                logger.info("Seeding initial tables...")
                initial_tables = [
                    Table(table_number=1, seats=2, status='available'),
                    Table(table_number=2, seats=2, status='available'),
                    Table(table_number=3, seats=4, status='available'),
                    Table(table_number=4, seats=4, status='available'),
                    Table(table_number=5, seats=4, status='available'),
                    Table(table_number=6, seats=6, status='available'),
                    Table(table_number=7, seats=6, status='available'),
                    Table(table_number=8, seats=8, status='available'),
                    Table(table_number=9, seats=8, status='available'),
                    Table(table_number=10, seats=10, status='available'),
                ]
                for table in initial_tables:
                    db.session.add(table)
                db.session.commit()
                logger.info(f"Added {len(initial_tables)} tables")
            
            # Create admin user if not exists
            if User.query.filter_by(email='admin@example.com').first() is None:
                logger.info("Creating admin user...")
                hashed_password = bcrypt.generate_password_hash('admin123').decode('utf-8')
                admin = User(
                    name='Admin User',
                    email='admin@example.com',
                    password=hashed_password,
                    role='admin'
                )
                db.session.add(admin)
                db.session.commit()
                logger.info("Admin user created: admin@example.com / admin123")
            
            # Create demo customer
            if User.query.filter_by(email='customer@example.com').first() is None:
                logger.info("Creating demo customer...")
                hashed_password = bcrypt.generate_password_hash('customer123').decode('utf-8')
                customer = User(
                    name='Demo Customer',
                    email='customer@example.com',
                    password=hashed_password,
                    role='customer'
                )
                db.session.add(customer)
                db.session.commit()
                logger.info("Demo customer created: customer@example.com / customer123")
            
            logger.info(f"Database ready - Tables: {Table.query.count()}, Users: {User.query.count()}")
            
        except Exception as e:
            logger.error(f"Database initialization error: {e}")
    
    return app