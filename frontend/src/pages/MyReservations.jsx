import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000';

const MyReservations = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please login again');
                return;
            }
            
            const response = await axios.get(`${API_URL}/api/bookings/user`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log('Bookings response:', response.data);
            setBookings(response.data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            if (error.response?.status === 401) {
                toast.error('Session expired. Please login again.');
            } else if (error.response?.status !== 422) {
                toast.error('Failed to fetch bookings');
            }
        } finally {
            setLoading(false);
        }
    };

    const cancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) {
            return;
        }
        
        setCancelling(bookingId);
        
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please login again');
                return;
            }
            
            console.log(`Cancelling booking ${bookingId}...`);
            
            const response = await axios.delete(`${API_URL}/api/bookings/${bookingId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            console.log('Cancel response:', response.data);
            toast.success('Booking cancelled successfully!');
            
            // Refresh the bookings list
            await fetchBookings();
            
        } catch (error) {
            console.error('Error cancelling booking:', error);
            
            let errorMessage = 'Failed to cancel booking. Please try again.';
            if (error.response) {
                console.error('Error status:', error.response.status);
                console.error('Error data:', error.response.data);
                errorMessage = error.response.data?.message || errorMessage;
                
                if (error.response.status === 401) {
                    errorMessage = 'Session expired. Please login again.';
                } else if (error.response.status === 403) {
                    errorMessage = 'You are not authorized to cancel this booking.';
                } else if (error.response.status === 404) {
                    errorMessage = 'Booking not found.';
                }
            } else if (error.request) {
                errorMessage = 'No response from server. Please check your connection.';
            }
            
            toast.error(errorMessage);
        } finally {
            setCancelling(null);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                    <p className="mt-2 text-gray-600">Loading your reservations...</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">My Reservations</h1>
            
            {bookings.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <p className="text-gray-600">No reservations found.</p>
                    <button
                        onClick={fetchBookings}
                        className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                    >
                        Refresh
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">
                                        Table #{booking.table_number}
                                    </h3>
                                    <p className="text-gray-600">
                                        Date: {booking.booking_date} at {booking.booking_time}
                                    </p>
                                    <p className="text-gray-600">Guests: {booking.guests}</p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Booking ID: #{booking.id}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className={`inline-block px-3 py-1 rounded-full text-sm mb-3 ${
                                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {booking.status}
                                    </span>
                                    <br />
                                    {booking.status !== 'cancelled' && (
                                        <button
                                            onClick={() => cancelBooking(booking.id)}
                                            disabled={cancelling === booking.id}
                                            className={`text-red-600 hover:text-red-800 ${
                                                cancelling === booking.id ? 'opacity-50 cursor-not-allowed' : ''
                                            }`}
                                        >
                                            {cancelling === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyReservations;