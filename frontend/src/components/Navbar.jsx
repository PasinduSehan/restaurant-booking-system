import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUser, FiCalendar, FiHome } from 'react-icons/fi';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center py-4">
                    <Link to="/" className="text-2xl font-bold text-red-600">
                        🍽️ TableBook
                    </Link>
                    
                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="text-gray-700 hover:text-red-600">
                                        Admin Panel
                                    </Link>
                                )}
                                <Link to="/dashboard" className="text-gray-700 hover:text-red-600">
                                    Dashboard
                                </Link>
                                <Link to="/booking" className="text-gray-700 hover:text-red-600">
                                    Book Table
                                </Link>
                                <Link to="/reservations" className="text-gray-700 hover:text-red-600">
                                    My Bookings
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center space-x-1 text-gray-700 hover:text-red-600"
                                >
                                    <FiLogOut />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-700 hover:text-red-600">
                                    Login
                                </Link>
                                <Link to="/register" className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

