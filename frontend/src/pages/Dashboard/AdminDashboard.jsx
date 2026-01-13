import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { FlaskConical, Loader2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalStudents: 0,
        activeBookings: 0,
        totalEquipment: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // 1. Fetch Total Students
            const { count: studentCount, error: studentError } = await supabase
                .from('students')
                .select('*', { count: 'exact', head: true });

            if (studentError) throw studentError;

            // 2. Fetch Active Bookings (Future dates)
            const today = new Date().toISOString().split('T')[0];
            const { count: bookingCount, error: bookingError } = await supabase
                .from('lab_bookings')
                .select('*', { count: 'exact', head: true })
                .gte('booking_date', today);

            if (bookingError) throw bookingError;

            // 3. Fetch Total Equipment
            const { count: equipmentCount, error: equipmentError } = await supabase
                .from('equipment')
                .select('*', { count: 'exact', head: true });

            if (equipmentError) throw equipmentError;

            setStats({
                totalStudents: studentCount || 0,
                activeBookings: bookingCount || 0,
                totalEquipment: equipmentCount || 0
            });

            // 4. Fetch Recent Activity (Latest 5 bookings with student info)
            const { data: recentBookings, error: recentError } = await supabase
                .from('lab_bookings')
                .select(`
                    lab_booking_id,
                    booking_date,
                    start_time,
                    student:students (first_name, last_name, registration_number),
                    lab:labs (lab_name)
                `)
                .order('booking_date', { ascending: false })
                .limit(5);

            if (recentError) throw recentError;
            setRecentActivity(recentBookings || []);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, change, color }) => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-4">{title}</h3>
            <div className="flex items-end justify-between">
                <span className="text-3xl font-extrabold text-navy-900">
                    {loading ? <div className="h-8 w-16 bg-gray-200 animate-pulse rounded"></div> : value}
                </span>
                <span className={`text-xs font-bold px-2 py-1 rounded-md ${color === 'green' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                    {change}
                </span>
            </div>
        </div>
    );

    return (
        <AdminLayout
            title="Dashboard"
            action={
                <button className="bg-navy-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors shadow-lg shadow-navy-900/20">
                    Generate Report
                </button>
            }
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total Students" value={stats.totalStudents} change="Active" color="blue" />
                <StatCard title="Active Listings" value={stats.activeBookings} change="Bookings" color="green" />
                <StatCard title="Equipment" value={stats.totalEquipment} change="Total Items" color="green" />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="font-bold text-navy-900">Recent Activity</h3>
                </div>
                <div className="p-0">
                    {loading ? (
                        <div className="p-8 flex justify-center">
                            <Loader2 className="animate-spin text-navy-900" size={24} />
                        </div>
                    ) : recentActivity.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm">
                            No recent activity found.
                        </div>
                    ) : (
                        recentActivity.map((booking) => (
                            <div key={booking.lab_booking_id} className="flex items-center justify-between p-4 px-6 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                        <FlaskConical size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">
                                            Booking: {booking.lab?.lab_name || 'Lab'}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {booking.student?.first_name} {booking.student?.last_name} ({booking.student?.registration_number})
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xs font-bold text-navy-900">{booking.booking_date}</span>
                                    <span className="text-xs text-gray-400">{booking.start_time.slice(0, 5)}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminDashboard;
