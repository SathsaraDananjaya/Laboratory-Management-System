import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import AdminLayout from '../../layouts/AdminLayout';
import { Search, Loader2, Calendar, User, Clock, Plus, Trash2, X } from 'lucide-react';

const AdminTimetableManagement = () => {
    const [labs, setLabs] = useState([]);
    const [lecturers, setLecturers] = useState([]);
    const [selectedLabId, setSelectedLabId] = useState('');
    const [timetable, setTimetable] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null); // { weekday, startTime, endTime }
    const [selectedLecturer, setSelectedLecturer] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Constants
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = [
        { label: '08:00 - 10:00', start: '08:00:00', end: '10:00:00' },
        { label: '10:00 - 12:00', start: '10:00:00', end: '12:00:00' },
        { label: '13:00 - 15:00', start: '13:00:00', end: '15:00:00' },
        { label: '15:00 - 17:00', start: '15:00:00', end: '17:00:00' }
    ];

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedLabId) {
            fetchTimetable();
        } else {
            setTimetable([]);
        }
    }, [selectedLabId]);

    const fetchInitialData = async () => {
        const { data: lData } = await supabase.from('labs').select('lab_id, lab_name');
        const { data: lecData } = await supabase.from('lecturers').select('lecturer_id, first_name, last_name');
        setLabs(lData || []);
        if (lData && lData.length > 0) setSelectedLabId(lData[0].lab_id);
        setLecturers(lecData || []);
    };

    const fetchTimetable = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('lab_lectures')
                .select(`
                    lab_lecture_id,
                    weekday,
                    start_time,
                    end_time,
                    lecturer_id,
                    lecturers (first_name, last_name)
                `)
                .eq('lab_id', selectedLabId);

            if (error) throw error;
            setTimetable(data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCellClick = (weekday, slot) => {
        // Check if exists
        const existing = timetable.find(
            t => t.weekday === weekday && t.start_time === slot.start
        );

        if (existing) {
            // If exists, maybe prompt to delete?
            if (window.confirm(`Remove lecture by ${existing.lecturers.first_name} ${existing.lecturers.last_name}?`)) {
                deleteLecture(existing.lab_lecture_id);
            }
        } else {
            // Open add modal
            setSelectedSlot({ weekday, ...slot });
            setSelectedLecturer('');
            setShowModal(true);
        }
    };

    const deleteLecture = async (id) => {
        try {
            const { error } = await supabase.from('lab_lectures').delete().eq('lab_lecture_id', id);
            if (error) throw error;
            fetchTimetable();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleSaveLecture = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { error } = await supabase.from('lab_lectures').insert([{
                lab_id: selectedLabId,
                lecturer_id: selectedLecturer,
                weekday: selectedSlot.weekday,
                start_time: selectedSlot.start,
                end_time: selectedSlot.end,
                this_week_status: 'confirmed'
            }]);

            if (error) throw error;

            setShowModal(false);
            fetchTimetable();
        } catch (error) {
            alert(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const getCellContent = (weekday, startTime) => {
        const lecture = timetable.find(t => t.weekday === weekday && t.start_time === startTime);
        if (lecture) {
            return (
                <div className="bg-blue-100 text-blue-800 p-2 rounded-md text-xs border border-blue-200 shadow-sm">
                    <div className="font-bold truncate">{lecture.lecturers.first_name} {lecture.lecturers.last_name}</div>
                    <div className="text-blue-600 text-[10px]">Lecture</div>
                </div>
            );
        }
        return <div className="h-full w-full opacity-0 hover:opacity-100 flex items-center justify-center text-gray-400 text-xs"><Plus size={16} /> Add</div>;
    };

    return (
        <AdminLayout
            title="Timetable Management"
            action={
                <div className="flex items-center gap-2">
                    <span className="text-gray-600 text-sm font-medium">Select Lab:</span>
                    <select
                        value={selectedLabId}
                        onChange={(e) => setSelectedLabId(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 w-64 shadow-sm"
                    >
                        {labs.map(lab => (
                            <option key={lab.lab_id} value={lab.lab_id}>{lab.lab_name}</option>
                        ))}
                    </select>
                </div>
            }
        >
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="animate-spin text-navy-900" size={32} />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-center border-collapse">
                            <thead>
                                <tr>
                                    <th className="p-3 border-b-2 border-gray-100 w-32 bg-gray-50 text-gray-600 font-bold text-sm">Time / Day</th>
                                    {weekdays.map(day => (
                                        <th key={day} className="p-3 border-b-2 border-gray-100 bg-gray-50 text-gray-600 font-bold text-sm min-w-[160px]">
                                            {day}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {timeSlots.map(slot => (
                                    <tr key={slot.label}>
                                        <td className="p-4 border-b border-gray-100 border-r bg-gray-50 text-gray-500 text-xs font-bold">
                                            {slot.label}
                                        </td>
                                        {weekdays.map(day => (
                                            <td
                                                key={`${day}-${slot.label}`}
                                                className="p-2 border-b border-gray-100 border-r last:border-r-0 cursor-pointer hover:bg-gray-50 transition-colors h-24 align-top"
                                                onClick={() => handleCellClick(day, slot)}
                                            >
                                                {getCellContent(day, slot.start)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-navy-900">Assign Lecture</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="mb-4 text-sm text-gray-600">
                                <strong>{selectedSlot?.weekday}</strong>, {selectedSlot?.label}
                            </div>
                            <form onSubmit={handleSaveLecture} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Lecturer</label>
                                    <select
                                        required
                                        value={selectedLecturer}
                                        onChange={(e) => setSelectedLecturer(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select Lecturer</option>
                                        {lecturers.map(lec => (
                                            <option key={lec.lecturer_id} value={lec.lecturer_id}>
                                                {lec.first_name} {lec.last_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full bg-navy-900 text-white py-2.5 rounded-lg font-bold text-sm hover:bg-navy-800 transition-colors disabled:opacity-50"
                                >
                                    {submitting ? 'Saving...' : 'Assign Slot'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminTimetableManagement;
