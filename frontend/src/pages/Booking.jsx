import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const API_URL = 'http://localhost:5000';

const Booking = () => {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState('');
    const [bookingDate, setBookingDate] = useState(new Date());
    const [bookingTime, setBookingTime] = useState('19:00');
    const [guests, setGuests] = useState(2);
    const [loading, setLoading] = useState(false);
    const [fetchingTables, setFetchingTables] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTables();
    }, []);

    const fetchTables = async () => {
        setFetchingTables(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/tables`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.data && Array.isArray(response.data)) {
                const availableTables = response.data.filter(table => table.status === 'available');
                setTables(availableTables);
                
                if (availableTables.length === 0) {
                    setError('No tables available for booking.');
                } else {
                    toast.success(`Found ${availableTables.length} available tables!`);
                }
            }
        } catch (error) {
            console.error('Error fetching tables:', error);
            setError('Failed to load tables');
            toast.error('Failed to fetch tables');
        } finally {
            setFetchingTables(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!selectedTable) {
            toast.error('Please select a table');
            return;
        }
        
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please login again');
                return;
            }
            
            // Format date and time exactly as backend expects
            const year = bookingDate.getFullYear();
            const month = String(bookingDate.getMonth() + 1).padStart(2, '0');
            const day = String(bookingDate.getDate()).padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
            const formattedTime = `${bookingTime}:00`;
            
            const bookingData = {
                table_id: parseInt(selectedTable),
                booking_date: formattedDate,
                booking_time: formattedTime,
                guests: parseInt(guests)
            };
            
            console.log('Sending booking data:', bookingData);
            
            const response = await axios.post(`${API_URL}/api/book`, bookingData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('Booking response:', response.data);
            toast.success('Booking created successfully!');
            
            // Reset form
            setSelectedTable('');
            setGuests(2);
            setBookingDate(new Date());
            setBookingTime('19:00');
            
            // Refresh tables
            await fetchTables();
            
        } catch (error) {
            console.error('Booking error:', error);
            
            let errorMessage = 'Booking failed. Please try again.';
            if (error.response) {
                console.error('Error status:', error.response.status);
                console.error('Error data:', error.response.data);
                errorMessage = error.response.data?.message || errorMessage;
            } else if (error.request) {
                errorMessage = 'No response from server. Please check if backend is running.';
            }
            
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (fetchingTables) {
        return (
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Book a Table</h1>
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mb-4"></div>
                    <div className="text-gray-600">Loading available tables...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Book a Table</h1>
            
            {error ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                    <h3 className="text-xl font-semibold text-yellow-800 mb-2">No Tables Available</h3>
                    <p className="text-yellow-700 mb-4">{error}</p>
                    <button
                        onClick={fetchTables}
                        className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
                    >
                        Refresh Tables
                    </button>
                </div>
            ) : tables.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                    <h3 className="text-xl font-semibold text-yellow-800 mb-2">No Tables Available</h3>
                    <p className="text-yellow-700">
                        All tables are currently booked. Please check back later.
                    </p>
                    <button
                        onClick={fetchTables}
                        className="mt-4 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
                    >
                        Refresh
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            Select Table <span className="text-red-600">*</span>
                        </label>
                        <select
                            value={selectedTable}
                            onChange={(e) => setSelectedTable(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                            required
                        >
                            <option value="">-- Choose a table --</option>
                            {tables.map((table) => (
                                <option key={table.id} value={table.id}>
                                    Table {table.table_number} - {table.seats} seats {table.seats >= guests ? '✓' : '⚠️'}
                                </option>
                            ))}
                        </select>
                        <p className="text-sm text-gray-500 mt-1">
                            {tables.length} table(s) available
                        </p>
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            Number of Guests <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="20"
                            value={guests}
                            onChange={(e) => setGuests(parseInt(e.target.value))}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            Booking Date <span className="text-red-600">*</span>
                        </label>
                        <DatePicker
                            selected={bookingDate}
                            onChange={(date) => setBookingDate(date)}
                            minDate={new Date()}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                            dateFormat="yyyy-MM-dd"
                            required
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 font-semibold mb-2">
                            Booking Time <span className="text-red-600">*</span>
                        </label>
                        <select
                            value={bookingTime}
                            onChange={(e) => setBookingTime(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                            required
                        >
                            <option value="12:00">12:00 PM</option>
                            <option value="13:00">1:00 PM</option>
                            <option value="14:00">2:00 PM</option>
                            <option value="18:00">6:00 PM</option>
                            <option value="19:00">7:00 PM</option>
                            <option value="20:00">8:00 PM</option>
                            <option value="21:00">9:00 PM</option>
                        </select>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg mb-6">
                        <p className="text-sm text-blue-800">
                            <strong>Booking Policy:</strong> Please arrive on time. 
                            Tables will be held for 15 minutes after the booking time.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition disabled:bg-gray-400 font-semibold"
                    >
                        {loading ? 'Processing Booking...' : 'Confirm Booking'}
                    </button>
                </form>
            )}
        </div>
    );
};

export default Booking;