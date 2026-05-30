from flask import Blueprint, request, jsonify
from app import db
from app.models import User, Table, Reservation
from app.utils.decorators import admin_required
from flask_jwt_extended import jwt_required
from sqlalchemy import func
from datetime import date, timedelta

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/admin/bookings', methods=['GET'])
@jwt_required()
@admin_required
def get_all_bookings():
    bookings = Reservation.query.order_by(Reservation.booking_date.desc()).all()
    
    return jsonify([{
        'id': b.id,
        'user_name': b.user.name,
        'user_email': b.user.email,
        'table_number': b.table.table_number,
        'booking_date': b.booking_date.isoformat(),
        'booking_time': b.booking_time.isoformat(),
        'guests': b.guests,
        'status': b.status
    } for b in bookings]), 200

@admin_bp.route('/admin/bookings/<int:booking_id>/status', methods=['PUT'])
@jwt_required()
@admin_required
def update_booking_status(booking_id):
    data = request.get_json()
    booking = Reservation.query.get_or_404(booking_id)
    
    booking.status = data.get('status', booking.status)
    db.session.commit()
    
    return jsonify({'message': 'Booking status updated successfully'}), 200

@admin_bp.route('/admin/dashboard', methods=['GET'])
@jwt_required()
@admin_required
def get_dashboard_stats():
    total_users = User.query.filter_by(role='customer').count()
    total_bookings = Reservation.query.count()
    available_tables = Table.query.filter_by(status='available').count()
    pending_bookings = Reservation.query.filter_by(status='pending').count()

    # Weekly booking counts for the last 7 days
    today = date.today()
    start_date = today - timedelta(days=6)
    bookings_by_date = (
        db.session.query(
            Reservation.booking_date,
            func.count(Reservation.id).label('count')
        )
        .filter(Reservation.booking_date >= start_date)
        .group_by(Reservation.booking_date)
        .all()
    )
    bookings_by_date_map = {row.booking_date.isoformat(): row.count for row in bookings_by_date}
    weekly_bookings = [
        {
            'date': (start_date + timedelta(days=i)).isoformat(),
            'count': bookings_by_date_map.get((start_date + timedelta(days=i)).isoformat(), 0)
        }
        for i in range(7)
    ]

    # Booking status distribution
    status_counts = (
        db.session.query(
            Reservation.status,
            func.count(Reservation.id).label('count')
        )
        .group_by(Reservation.status)
        .all()
    )
    booking_distribution = [
        {'status': row.status, 'count': row.count}
        for row in status_counts
    ]

    # Get recent bookings
    recent_bookings = Reservation.query.order_by(Reservation.created_at.desc()).limit(10).all()
    
    return jsonify({
        'total_users': total_users,
        'total_bookings': total_bookings,
        'available_tables': available_tables,
        'pending_bookings': pending_bookings,
        'weekly_bookings': weekly_bookings,
        'booking_distribution': booking_distribution,
        'recent_bookings': [{
            'id': b.id,
            'user_name': b.user.name,
            'table_number': b.table.table_number,
            'booking_date': b.booking_date.isoformat(),
            'status': b.status
        } for b in recent_bookings]
    }), 200

    