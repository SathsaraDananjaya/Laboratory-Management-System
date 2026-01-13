import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Loader2, Users } from 'lucide-react';
import LecturerLayout from '../../layouts/LecturerLayout';

const LecturerDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [lecturerName, setLecturerName] = useState('Lecturer');
    const [lectures, setLectures] = useState([]);
    const [stats, setStats] = useState({ totalLectures: 0 });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                navigate('/login');
                return;
            }

            const { data: lecturer } = await supabase
                .from('lecturers')
                .select('lecturer_id, first_name')
                .eq('user_id', user.id)
                .single();

            if (lecturer) {
                setLecturerName(lecturer.first_name);

                // Get My Lectures (Timetable)
                const { data: myLectures } = await supabase
                    .from('lab_lectures')
                    .select(`
                        weekday,
                        start_time,
                        end_time,
                        lab:labs(lab_name)
                    `)
                    .eq('lecturer_id', lecturer.lecturer_id)
                    .eq('this_week_status', 'confirmed');

                setLectures(myLectures || []);
                setStats({ totalLectures: myLectures?.length || 0 });
            }

        } catch (error) {
            console.error("Error loading lecturer data:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <LecturerLayout lecturerName={lecturerName}>
            <div className="max-w-5xl mx-auto">
                {/* Welcome Card */}
                <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-2xl p-8 text-white shadow-xl mb-8 relative overflow-hidden">
                    <div className="relative z-10">
                        <h2 className="text-2xl font-bold mb-2">Manage your labs</h2>
                        <p className="text-orange-100 max-w-lg mb-6">Check your lecture schedule or book a lab for extra sessions.</p>
                        <button
                            onClick={() => navigate('/dashboard/lecturer/booking')}
                            className="bg-white text-orange-600 px-6 py-2 rounded-lg font-bold hover:bg-orange-50 transition-colors"
                        >
                            Book Lab
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Clock className="text-orange-500" size={20} />
                            My Weekly Schedule
                        </h3>
                        <div className="space-y-4">
                            {loading ? (
                                <div className="flex justify-center p-4">
                                    <Loader2 className="animate-spin text-orange-500" />
                                </div>
                            ) : lectures.length === 0 ? (
                                <p className="text-gray-500 text-sm text-center py-4">No confirmed lectures this week.</p>
                            ) : (
                                lectures.map((lex, idx) => (
                                    <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                                        <div className="text-center bg-white rounded-lg p-2 min-w-[3.5rem] shadow-sm">
                                            <span className="block text-sm font-bold text-gray-900">{lex.weekday.slice(0, 3)}</span>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">{lex.lab?.lab_name}</h4>
                                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                                <Clock size={12} /> {lex.start_time.slice(0, 5)} - {lex.end_time.slice(0, 5)}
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
                            <div className="p-4 bg-orange-50 rounded-xl">
                                <p className="text-orange-600 text-sm font-semibold">Weekly Lectures</p>
                                <p className="text-2xl font-bold text-navy-900 mt-1">{stats.totalLectures}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </LecturerLayout>
    );
};

export default LecturerDashboard;
