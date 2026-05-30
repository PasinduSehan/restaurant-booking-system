import React from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiUsers, FiCheckCircle } from 'react-icons/fi';

const Home = () => {
    return (
        <div>
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-red-600 to-red-800 text-white rounded-2xl p-12 mb-12">
                <div className="max-w-3xl mx-auto text-center">
                    <h1 className="text-5xl font-bold mb-4">
                        Reserve Your Table Instantly
                    </h1>
                    <p className="text-xl mb-8">
                        Book your perfect dining experience with just a few clicks
                    </p>
                    <Link
                        to="/booking"
                        className="inline-block bg-white text-red-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
                    >
                        Book Now
                    </Link>
                </div>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-8 mb-12">
                <div className="bg-white p-6 rounded-lg shadow-md text-center">
                    <FiClock className="text-4xl text-red-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Easy Booking</h3>
                    <p className="text-gray-600">Book your table in minutes with our simple interface</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md text-center">
                    <FiUsers className="text-4xl text-red-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Flexible Groups</h3>
                    <p className="text-gray-600">Tables available for 2 to 12 people</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md text-center">
                    <FiCheckCircle className="text-4xl text-red-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Instant Confirmation</h3>
                    <p className="text-gray-600">Get immediate confirmation for your booking</p>
                </div>
            </div>

            {/* Available Tables Preview */}
            <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-3xl font-bold mb-6 text-center">Our Tables</h2>
                <div className="grid md:grid-cols-3 gap-6">
                    {[2, 4, 6].map((seats) => (
                        <div key={seats} className="border rounded-lg p-4 text-center">
                            <div className="text-4xl mb-2">🍽️</div>
                            <h3 className="font-semibold text-lg">Table for {seats}</h3>
                            <p className="text-gray-600">Perfect for {seats === 2 ? 'couples' : seats === 4 ? 'families' : 'groups'}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;

