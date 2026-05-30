import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
    const [stats, setStats] = useState({});
    const [weeklyBookings, setWeeklyBookings] = useState([]);
    const [bookingDistribution, setBookingDistribution] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [tables, setTables] = useState([]);
    const [showTableForm, setShowTableForm] = useState(false);
    const [editingTable, setEditingTable] = useState(null);
    const [tableForm, setTableForm] = useState({ table_number: '', seats: '', status: 'available' });

    useEffect(() => {
        fetchDashboardData();
        fetchAllBookings();
        fetchTables();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/dashboard');
            setStats(response.data);
            setWeeklyBookings(response.data.weekly_bookings || []);
            setBookingDistribution(response.data.booking_distribution || []);
        } catch (error) {
            toast.error('Failed to fetch dashboard data');
        }
    };

    const fetchAllBookings = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/bookings');
            setAllBookings(response.data);
        } catch (error) {
            toast.error('Failed to fetch bookings');
        }
    };

    const fetchTables = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/tables');
            setTables(response.data);
        } catch (error) {
            toast.error('Failed to fetch tables');
        }
    };

    const updateBookingStatus = async (bookingId, status) => {
        try {
            await axios.put(`http://localhost:5000/api/admin/bookings/${bookingId}/status`, { status });
            toast.success('Booking status updated');
            fetchAllBookings();
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to update booking status');
        }
    };

    const handleTableSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingTable) {
                await axios.put(`http://localhost:5000/api/tables/${editingTable.id}`, tableForm);
                toast.success('Table updated successfully');
            } else {
                await axios.post('http://localhost:5000/api/tables', tableForm);
                toast.success('Table added successfully');
            }
            fetchTables();
            setShowTableForm(false);
            setEditingTable(null);
            setTableForm({ table_number: '', seats: '', status: 'available' });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        }
    };

    const deleteTable = async (tableId) => {
        if (window.confirm('Are you sure you want to delete this table?')) {
            try {
                await axios.delete(`http://localhost:5000/api/tables/${tableId}`);
                toast.success('Table deleted successfully');
                fetchTables();
            } catch (error) {
                toast.error('Failed to delete table');
            }
        }
    };

    const chartData = weeklyBookings.length ? weeklyBookings.map((item) => ({
        name: item.date,
        bookings: item.count,
    })) : [
        { name: 'Mon', bookings: 0 },
        { name: 'Tue', bookings: 0 },
        { name: 'Wed', bookings: 0 },
        { name: 'Thu', bookings: 0 },
        { name: 'Fri', bookings: 0 },
        { name: 'Sat', bookings: 0 },
        { name: 'Sun', bookings: 0 },
    ];

    const distributionData = bookingDistribution.length ? bookingDistribution.map((item) => ({
        name: item.status,
        count: item.count,
    })) : [
        { name: 'pending', count: 0 },
        { name: 'confirmed', count: 0 },
        { name: 'cancelled', count: 0 },
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
            
            {/* Stats Cards */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-2xl font-bold text-red-600">{stats.total_users || 0}</div>
                    <div className="text-gray-600">Total Users</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-2xl font-bold text-red-600">{stats.total_bookings || 0}</div>
                    <div className="text-gray-600">Total Bookings</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-2xl font-bold text-red-600">{stats.available_tables || 0}</div>
                    <div className="text-gray-600">Available Tables</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-2xl font-bold text-red-600">{stats.pending_bookings || 0}</div>
                    <div className="text-gray-600">Pending Bookings</div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold mb-4">Weekly Bookings</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="bookings" stroke="#dc2626" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold mb-4">Booking Distribution</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={distributionData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#dc2626" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Tables Management */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Manage Tables</h2>
                    <button
                        onClick={() => {
                            setEditingTable(null);
                            setTableForm({ table_number: '', seats: '', status: 'available' });
                            setShowTableForm(!showTableForm);
                        }}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                    >
                        Add Table
                    </button>
                </div>

                {showTableForm && (
                    <form onSubmit={handleTableSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
                        <div className="grid md:grid-cols-3 gap-4">
                            <input
                                type="number"
                                placeholder="Table Number"
                                value={tableForm.table_number}
                                onChange={(e) => setTableForm({ ...tableForm, table_number: e.target.value })}
                                className="px-3 py-2 border rounded-lg"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Seats"
                                value={tableForm.seats}
                                onChange={(e) => setTableForm({ ...tableForm, seats: e.target.value })}
                                className="px-3 py-2 border rounded-lg"
                                required
                            />
                            <select
                                value={tableForm.status}
                                onChange={(e) => setTableForm({ ...tableForm, status: e.target.value })}
                                className="px-3 py-2 border rounded-lg"
                            >
                                <option value="available">Available</option>
                                <option value="maintenance">Maintenance</option>
                            </select>
                        </div>
                        <div className="mt-4 flex justify-end space-x-2">
                            <button
                                type="button"
                                onClick={() => setShowTableForm(false)}
                                className="px-4 py-2 border rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-red-600 text-white rounded-lg"
                            >
                                {editingTable ? 'Update' : 'Add'} Table
                            </button>
                        </div>
                    </form>
                )}

                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead>
                            <tr>
                                <th className="text-left py-2">Table #</th>
                                <th className="text-left py-2">Seats</th>
                                <th className="text-left py-2">Status</th>
                                <th className="text-left py-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tables.map((table) => (
                                <tr key={table.id} className="border-t">
                                    <td className="py-2">{table.table_number}</td>
                                    <td className="py-2">{table.seats}</td>
                                    <td className="py-2">
                                        <span className={`px-2 py-1 rounded-full text-xs ${
                                            table.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                            {table.status}
                                        </span>
                                    </td>
                                    <td className="py-2">
                                        <button
                                            onClick={() => {
                                                setEditingTable(table);
                                                setTableForm({
                                                    table_number: table.table_number,
                                                    seats: table.seats,
                                                    status: table.status
                                                });
                                                setShowTableForm(true);
                                            }}
                                            className="text-blue-600 hover:text-blue-800 mr-2"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => deleteTable(table.id)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* All Bookings */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">All Bookings</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead>
                            <tr>
                                <th className="text-left py-2">Customer</th>
                                <th className="text-left py-2">Table</th>
                                <th className="text-left py-2">Date</th>
                                <th className="text-left py-2">Time</th>
                                <th className="text-left py-2">Guests</th>
                                <th className="text-left py-2">Status</th>
                                <th className="text-left py-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allBookings.map((booking) => (
                                <tr key={booking.id} className="border-t">
                                    <td className="py-2">
                                        <div>{booking.user_name}</div>
                                        <div className="text-sm text-gray-600">{booking.user_email}</div>
                                    </td>
                                    <td className="py-2">Table {booking.table_number}</td>
                                    <td className="py-2">{booking.booking_date}</td>
                                    <td className="py-2">{booking.booking_time}</td>
                                    <td className="py-2">{booking.guests}</td>
                                    <td className="py-2">
                                        <select
                                            value={booking.status}
                                            onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                                            className="px-2 py-1 border rounded"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td className="py-2">
                                        <button
                                            onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                                            className="text-green-600 hover:text-green-800 mr-2"
                                        >
                                            Confirm
                                        </button>
                                        <button
                                            onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Cancel
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

