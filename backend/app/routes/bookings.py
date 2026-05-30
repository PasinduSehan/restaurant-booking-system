from flask import Blueprint, request, jsonify
from app import db
from app.models import Reservation, Table, User
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
import logging
import json

logger = logging.getLogger(__name__)
bookings_bp = Blueprint('bookings', __name__)

@bookings_bp.route('/book', methods=['POST'])
@jwt_required()
def create_booking():
    try:
        user_identity = get_jwt_identity()
        logger.info(f"Raw user identity: {user_identity}")

        if isinstance(user_identity, str):
            user_data = json.loads(user_identity)
        else:
            user_data = user_identity

        user_id = user_data['id']
        logger.info(f"Booking request from user: {user_id}")

        data = request.get_json()
        logger.info(f"Booking data: {data}")

        table_id = data.get('table_id')
        booking_date_str = data.get('booking_date')
        booking_time_str = data.get('booking_time')
        guests = data.get('guests')

        if not all([table_id, booking_date_str, booking_time_str, guests]):
            return jsonify({'message': 'Missing required fields'}), 400

        table = Table.query.get(table_id)
        if not table:
            return jsonify({'message': 'Table not found'}), 404

        booking_date = datetime.strptime(booking_date_str, '%Y-%m-%d').date()
        booking_time = datetime.strptime(booking_time_str, '%H:%M:%S').time()

        existing = Reservation.query.filter_by(
            table_id=table_id,
            booking_date=booking_date,
            booking_time=booking_time
        ).first()

        if existing:
            return jsonify({'message': 'Table already booked for this time'}), 400

        reservation = Reservation(
            user_id=user_id,
            table_id=table_id,
            booking_date=booking_date,
            booking_time=booking_time,
            guests=guests,
            status='confirmed'
        )

        db.session.add(reservation)
        db.session.commit()

        logger.info(f"Booking created: {reservation.id}")

        return jsonify({
            'message': 'Booking created successfully',
            'booking_id': reservation.id,
            'table_number': table.table_number
        }), 201

    except Exception as e:
        logger.error(f"Booking error: {e}")
        import traceback
        traceback.print_exc()
        db.session.rollback()
        return jsonify({'message': str(e)}), 500

@bookings_bp.route('/bookings/user', methods=['GET'])
@jwt_required()
def get_user_bookings():
    try:
        user_identity = get_jwt_identity()
        logger.info(f"Raw user identity: {user_identity}")

        if isinstance(user_identity, str):
            user_data = json.loads(user_identity)
        else:
            user_data = user_identity

        user_id = user_data['id']
        logger.info(f"Fetching bookings for user: {user_id}")

        bookings = (
            Reservation.query.filter_by(user_id=user_id)
            .order_by(Reservation.booking_date.desc())
            .all()
        )

        result = [
            {
                'id': b.id,
                'table_id': b.table_id,
                'table_number': b.table.table_number,
                'booking_date': b.booking_date.isoformat(),
                'booking_time': b.booking_time.strftime('%H:%M:%S'),
                'guests': b.guests,
                'status': b.status,
            }
            for b in bookings
        ]

        return jsonify(result), 200
    except Exception as e:
        logger.error(f"Error fetching bookings: {e}")
        return jsonify({'message': str(e)}), 500

@bookings_bp.route('/bookings/<int:booking_id>', methods=['DELETE'])
@jwt_required()
def cancel_booking(booking_id):
    try:
        user_identity = get_jwt_identity()
        logger.info(f"Cancelling booking {booking_id} for user: {user_identity}")

        if isinstance(user_identity, str):
            user_data = json.loads(user_identity)
        else:
            user_data = user_identity

        user_id = user_data['id']
        user_role = user_data.get('role', 'customer')

        booking = Reservation.query.get(booking_id)

        if not booking:
            logger.warning(f"Booking {booking_id} not found")
            return jsonify({'message': 'Booking not found'}), 404

        if booking.user_id != user_id and user_role != 'admin':
            logger.warning(f"User {user_id} not authorized to cancel booking {booking_id}")
            return jsonify({'message': 'You are not authorized to cancel this booking'}), 403

        booking.status = 'cancelled'
        db.session.commit()

        logger.info(f"Booking {booking_id} cancelled successfully by user {user_id}")

        return jsonify({
            'message': 'Booking cancelled successfully',
            'booking_id': booking_id,
            'status': 'cancelled'
        }), 200

    except Exception as e:
        logger.error(f"Error cancelling booking: {str(e)}")
        db.session.rollback()
        return jsonify({'message': f'Error cancelling booking: {str(e)}'}), 500

