import sys
import os

# Add the current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import create_app, db
from app.models import User, Table
from flask_bcrypt import Bcrypt

app = create_app()
bcrypt = Bcrypt()

def seed_database():
    with app.app_context():
        print("=" * 50)
        print("Starting database seeding...")
        print("=" * 50)
        
        # Create tables if they don't exist
        db.create_all()
        print("✓ Tables created/verified")
        
        # Check current table count
        current_tables = Table.query.count()
        print(f"Current tables in database: {current_tables}")
        
        if current_tables == 0:
            print("Creating tables...")
            tables = [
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
            for table in tables:
                db.session.add(table)
            db.session.commit()
            print(f"✓ Added {len(tables)} tables")
        else:
            print(f"✓ Tables already exist: {current_tables} tables found")
        
        # Create admin user
        if not User.query.filter_by(email='admin@example.com').first():
            print("Creating admin user...")
            admin = User(
                name='Admin User',
                email='admin@example.com',
                password=bcrypt.generate_password_hash('admin123').decode('utf-8'),
                role='admin'
            )
            db.session.add(admin)
            db.session.commit()
            print("✓ Admin user created (admin@example.com / admin123)")
        else:
            print("✓ Admin user already exists")
        
        # Create demo customer
        if not User.query.filter_by(email='customer@example.com').first():
            print("Creating demo customer...")
            customer = User(
                name='Demo Customer',
                email='customer@example.com',
                password=bcrypt.generate_password_hash('customer123').decode('utf-8'),
                role='customer'
            )
            db.session.add(customer)
            db.session.commit()
            print("✓ Demo customer created (customer@example.com / customer123)")
        else:
            print("✓ Demo customer already exists")
        
        print("=" * 50)
        print("DATABASE SEEDING COMPLETED!")
        print("=" * 50)
        print(f"Total tables: {Table.query.count()}")
        print(f"Total users: {User.query.count()}")
        print("\nAvailable tables:")
        for table in Table.query.all():
            print(f"  • Table {table.table_number}: {table.seats} seats - {table.status}")
        print("=" * 50)

if __name__ == '__main__':
    seed_database()