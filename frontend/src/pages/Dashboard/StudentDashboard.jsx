import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Loader2 } from 'lucide-react';
import StudentLayout from '../../layouts/StudentLayout';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [studentName, setStudentName] = useState('Student');
    const [bookings, setBookings] = useState([]);
    const [stats, setStats] = useState({ total: 0 });

    useEffect(() => {
        fetchStudentData();
    }, []);

    const fetchStudentData = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                navigate('/login');
                return;
            }

            const { data: student, error: studentError } = await supabase
                .from('students')
                .select('student_id, first_name')
                .eq('user_id', user.id)
                .single();

            if (student) {
                setStudentName(student.first_name);

                // Get Upcoming Bookings
                const today = new Date().toISOString().split('T')[0];
                const { data: bookingData } = await supabase
                    .from('lab_bookings')
                    .select(`
                        lab_booking_id,
                        booking_date,
                        start_time,
                        end_time,
                        lab:labs(lab_name)
                    `)
                    .eq('student_id', student.student_id)
                    .gte('booking_date', today)
                    .order('booking_date', { ascending: true })
                    .limit(5);

                setBookings(bookingData || []);

                // Get Stats
                const { count: totalCount } = await supabase
                    .from('lab_bookings')
                    .select('*', { count: 'exact', head: true })
                    .eq('student_id', student.student_id);

                setStats({ total: totalCount || 0 });
            }
        } catch (error) {
            console.error("Error loading student data:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <StudentLayout studentName={studentName}>
            <div className="max-w-5xl mx-auto">
                {/* Welcome Card */}
                <div className="bg-gradient-to-r from-blue-600 to-navy-700 rounded-2xl p-8 text-white shadow-xl mb-8 relative overflow-hidden">
                    <div className="relative z-10">
                        <h2 className="text-2xl font-bold mb-2">Ready to learn?</h2>
                        <p className="text-blue-100 max-w-lg mb-6">Check your upcoming lab sessions or book a new slot.</p>
                        <button
                            onClick={() => navigate('/dashboard/student/booking')}
                            className="bg-white text-blue-600 px-6 py-2 rounded-lg font-bold hover:bg-blue-50 transition-colors"
                        >
                            Book Now
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Calendar className="text-blue-600" size={20} />
                            Upcoming Sessions
                        </h3>
                        <div className="space-y-4">
                            {loading ? (
                                <div className="flex justify-center p-4">
                                    <Loader2 className="animate-spin text-blue-600" />
                                </div>
                            ) : bookings.length === 0 ? (
                                <p className="text-gray-500 text-sm text-center py-4">No upcoming bookings.</p>
                            ) : (
                                bookings.map((booking) => (
                                    <div key={booking.lab_booking_id} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                                        <div className="text-center bg-white rounded-lg p-2 min-w-[3.5rem] shadow-sm">
                                            <span className="block text-sm font-bold text-gray-900">{booking.booking_date.split('-')[2]}</span>
                                            <span className="block text-xs text-gray-500 uppercase">
                                                {new Date(booking.booking_date).toLocaleString('default', { month: 'short' })}
                                            </span>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">{booking.lab?.lab_name}</h4>
                                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                                <Clock size={12} /> {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-900 mb-4">Quick Stats</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-blue-50 rounded-xl">
                                <p className="text-blue-600 text-sm font-semibold">Total Bookings</p>
                                <p className="text-2xl font-bold text-navy-900 mt-1">{stats.total}</p>
                            </div>
                            <div className="p-4 bg-green-50 rounded-xl">
                                <p className="text-green-600 text-sm font-semibold">Upcoming</p>
                                <p className="text-2xl font-bold text-navy-900 mt-1">{bookings.length}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
};

export default StudentDashboard;
