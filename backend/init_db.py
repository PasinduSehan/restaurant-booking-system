from app import create_app, db
from app.models import User, Table, Reservation
from flask_bcrypt import Bcrypt
from datetime import datetime

def init_database():
    app = create_app()
    bcrypt = Bcrypt()
    
    with app.app_context():
        # Create all tables
        db.create_all()
        print("Tables created successfully!")
        
        # Check if admin exists
        admin = User.query.filter_by(email='admin@example.com').first()
        if not admin:
            # Create admin user
            admin = User(
                name='Admin User',
                email='admin@example.com',
                password=bcrypt.generate_password_hash('admin123').decode('utf-8'),
                role='admin'
            )
            db.session.add(admin)
            
            # Create sample tables if none exist
            if Table.query.count() == 0:
                sample_tables = [
                    Table(table_number=1, seats=2, status='available'),
                    Table(table_number=2, seats=2, status='available'),
                    Table(table_number=3, seats=4, status='available'),
                    Table(table_number=4, seats=4, status='available'),
                    Table(table_number=5, seats=6, status='available'),
                    Table(table_number=6, seats=6, status='available'),
                    Table(table_number=7, seats=8, status='available'),
                    Table(table_number=8, seats=8, status='available'),
                ]
                for table in sample_tables:
                    db.session.add(table)
                print("Sample tables created!")
            
            db.session.commit()
            print("="*50)
            print("Database initialized successfully!")
            print("Admin user created:")
            print("Email: admin@example.com")
            print("Password: admin123")
            print("="*50)
        else:
            print("Database already initialized!")
            print(f"Admin user exists: {admin.email}")

if __name__ == '__main__':
    init_database()