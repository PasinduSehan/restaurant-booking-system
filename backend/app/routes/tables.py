from flask import Blueprint, request, jsonify
from app import db
from app.models import Table
from app.utils.decorators import admin_required
from flask_jwt_extended import jwt_required

tables_bp = Blueprint('tables', __name__)

@tables_bp.route('/tables', methods=['GET'])
def get_tables():
    tables = Table.query.all()
    return jsonify([{
        'id': t.id,
        'table_number': t.table_number,
        'seats': t.seats,
        'status': t.status
    } for t in tables]), 200

@tables_bp.route('/tables', methods=['POST'])
@jwt_required()
@admin_required
def create_table():
    data = request.get_json()
    
    # Check if table number exists
    if Table.query.filter_by(table_number=data['table_number']).first():
        return jsonify({'message': 'Table number already exists'}), 400
    
    table = Table(
        table_number=data['table_number'],
        seats=data['seats'],
        status=data.get('status', 'available')
    )
    
    db.session.add(table)
    db.session.commit()
    
    return jsonify({'message': 'Table created successfully'}), 201

@tables_bp.route('/tables/<int:table_id>', methods=['PUT'])
@jwt_required()
@admin_required
def update_table(table_id):
    table = Table.query.get_or_404(table_id)
    data = request.get_json()
    
    table.table_number = data.get('table_number', table.table_number)
    table.seats = data.get('seats', table.seats)
    table.status = data.get('status', table.status)
    
    db.session.commit()
    
    return jsonify({'message': 'Table updated successfully'}), 200

@tables_bp.route('/tables/<int:table_id>', methods=['DELETE'])
@jwt_required()
@admin_required
def delete_table(table_id):
    table = Table.query.get_or_404(table_id)
    db.session.delete(table)
    db.session.commit()
    
    return jsonify({'message': 'Table deleted successfully'}), 200

# Add this debug endpoint at the end of the file

@tables_bp.route('/tables/debug', methods=['GET'])
@jwt_required()
def debug_tables():
    """Debug endpoint to check tables in database"""
    from app import db
    from app.models import Table
    
    tables = Table.query.all()
    table_count = Table.query.count()
    
    return jsonify({
        'count': table_count,
        'tables': [{
            'id': t.id,
            'table_number': t.table_number,
            'seats': t.seats,
            'status': t.status
        } for t in tables],
        'database_url': str(db.engine.url).replace('://', '://***:***@') if db.engine else 'Not connected'
    }), 200

@tables_bp.route('/tables/seed', methods=['POST'])
@jwt_required()
@admin_required
def seed_tables():
    """Seed initial tables if none exist"""
    from app.models import Table
    
    if Table.query.count() == 0:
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
        return jsonify({'message': f'Added {len(initial_tables)} tables'}), 201
    else:
        return jsonify({'message': 'Tables already exist', 'count': Table.query.count()}), 200
    