import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import LecturerLayout from '../../layouts/LecturerLayout';
import { Loader2 } from 'lucide-react';

const LecturerTimetable = () => {
    const [labs, setLabs] = useState([]);
    const [selectedLabId, setSelectedLabId] = useState('');
    const [timetable, setTimetable] = useState([]);
    const [loading, setLoading] = useState(false);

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
        setLabs(lData || []);
        if (lData && lData.length > 0) setSelectedLabId(lData[0].lab_id);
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

    const getCellContent = (weekday, startTime) => {
        const lecture = timetable.find(t => t.weekday === weekday && t.start_time === startTime);
        if (lecture) {
            return (
                <div className="bg-orange-100 text-orange-800 p-2 rounded-md text-xs border border-orange-200 shadow-sm h-full flex flex-col justify-center">
                    <div className="font-bold text-center">Lecture</div>
                    <div className="text-[10px] text-center">{lecture.lecturers.first_name}</div>
                </div>
            );
        }
        return <div className="h-full w-full flex items-center justify-center text-gray-300 text-xs">Free</div>;
    };

    return (
        <LecturerLayout title="Lab Timetables">
            <div className="mb-6 flex items-center gap-2">
                <span className="text-gray-600 text-sm font-medium">Select Lab:</span>
                <select
                    value={selectedLabId}
                    onChange={(e) => setSelectedLabId(e.target.value)}
                    className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block p-2.5 w-64 shadow-sm"
                >
                    {labs.map(lab => (
                        <option key={lab.lab_id} value={lab.lab_id}>{lab.lab_name}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="animate-spin text-orange-500" size={32} />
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
                                                className="p-2 border-b border-gray-100 border-r last:border-r-0 h-24 align-top"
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
        </LecturerLayout>
    );
};

export default LecturerTimetable;
