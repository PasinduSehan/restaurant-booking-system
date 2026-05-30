import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const { user } = useAuth();
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/bookings/user', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log('Bookings response:', response.data);
            setRecentBookings(response.data.slice(0, 5));
        } catch (error) {
            console.error('Error fetching bookings:', error);
            if (error.response?.status === 422) {
                // This might be because no bookings exist yet, which is fine
                console.log('No bookings found');
            } else {
                toast.error('Failed to fetch bookings');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Welcome back, {user?.name}!</h1>
            
            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
                <Link to="/booking" className="bg-gradient-to-r from-red-600 to-red-800 text-white rounded-lg p-6 hover:shadow-lg transition">
                    <h3 className="text-xl font-semibold mb-2">Book a Table</h3>
                    <p>Make a new reservation for your dining experience</p>
                </Link>
                <Link to="/reservations" className="bg-gradient-to-r from-gray-600 to-gray-800 text-white rounded-lg p-6 hover:shadow-lg transition">
                    <h3 className="text-xl font-semibold mb-2">My Reservations</h3>
                    <p>View and manage your existing bookings</p>
                </Link>
            </div>

            {/* Recent Bookings */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">Recent Bookings</h2>
                {recentBookings.length === 0 ? (
                    <p className="text-gray-600">No bookings yet. <Link to="/booking" className="text-red-600 hover:underline">Book your first table!</Link></p>
                ) : (
                    <div className="space-y-3">
                        {recentBookings.map((booking) => (
                            <div key={booking.id} className="border-b pb-3">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold">Table #{booking.table_number}</p>
                                        <p className="text-sm text-gray-600">{booking.booking_date} at {booking.booking_time}</p>
                                        <p className="text-sm">Guests: {booking.guests}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm ${
                                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {booking.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;