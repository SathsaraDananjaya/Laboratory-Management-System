import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import LecturerLayout from '../../layouts/LecturerLayout';
import { Search, Loader2, Calendar, Clock, Plus, X, Trash2 } from 'lucide-react';

const LecturerBooking = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [lecturerId, setLecturerId] = useState(null);

    // Dropdowns
    const [labs, setLabs] = useState([]);
    const [equipmentList, setEquipmentList] = useState([]);

    // Form Data
    const [formData, setFormData] = useState({
        lab_id: '',
        booking_date: '',
        start_time: '',
        end_time: '',
        selected_equipment: []
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data: lecturer } = await supabase.from('lecturers').select('lecturer_id').eq('user_id', user.id).single();
            if (lecturer) {
                setLecturerId(lecturer.lecturer_id);
                fetchBookings(lecturer.lecturer_id);
            }
        }
        const { data: lData } = await supabase.from('labs').select('*');
        const { data: eData } = await supabase.from('equipment').select('*');
        setLabs(lData || []);
        setEquipmentList(eData || []);
    };

    const fetchBookings = async (lId) => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('lab_bookings')
                .select(`
                    *,
                    lab:labs(lab_name),
                    lab_booking_equipment(equipment(name))
                `)
                .eq('lecturer_id', lId)
                .order('booking_date', { ascending: false });

            if (error) throw error;
            setBookings(data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBooking = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            // 1. Conflict Check: Lectures
            const dayOfWeek = new Date(formData.booking_date).toLocaleDateString('en-US', { weekday: 'long' });

            const { data: lectures } = await supabase
                .from('lab_lectures')
                .select('start_time, end_time')
                .eq('lab_id', formData.lab_id)
                .eq('weekday', dayOfWeek)
                .eq('this_week_status', 'confirmed');

            const hasLectureConflict = (lectures || []).some(lex =>
                (formData.start_time < lex.end_time) && (formData.end_time > lex.start_time)
            );

            if (hasLectureConflict) throw new Error(`Cannot book! Lecture scheduled on ${dayOfWeek}.`);

            // 2. Create Booking (AS LECTURER)
            // Note: student_id is omitted (null), lecturer_id is set.
            const { data: booking, error: bookingError } = await supabase
                .from('lab_bookings')
                .insert([{
                    lecturer_id: lecturerId, // Setting lecturer_id
                    lab_id: formData.lab_id,
                    booking_date: formData.booking_date,
                    start_time: formData.start_time,
                    end_time: formData.end_time
                }])
                .select()
                .single();

            if (bookingError) throw bookingError;

            // 3. Assign Equipment
            if (formData.selected_equipment.length > 0) {
                const equipmentInserts = formData.selected_equipment.map(eqId => ({
                    lab_booking_id: booking.lab_booking_id,
                    equipment_id: eqId
                }));
                await supabase.from('lab_booking_equipment').insert(equipmentInserts);

                // Update Availability
                await supabase.from('equipment').update({ availability: 'booked' }).in('equipment_id', formData.selected_equipment);
            }

            alert("Booking Confirmed!");
            setShowModal(false);
            fetchBookings(lecturerId);
            const { data: eData } = await supabase.from('equipment').select('*');
            setEquipmentList(eData || []);

        } catch (error) {
            alert(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = async (booking) => {
        if (!window.confirm("Cancel this booking?")) return;
        try {
            const { data: bookedEq } = await supabase.from('lab_booking_equipment').select('equipment_id').eq('lab_booking_id', booking.lab_booking_id);
            const eqIds = bookedEq.map(b => b.equipment_id);

            await supabase.from('lab_bookings').delete().eq('lab_booking_id', booking.lab_booking_id);

            if (eqIds.length > 0) {
                await supabase.from('equipment').update({ availability: 'available' }).in('equipment_id', eqIds);
            }

            fetchBookings(lecturerId);
            const { data: eData } = await supabase.from('equipment').select('*');
            setEquipmentList(eData || []);

        } catch (error) {
            alert(error.message);
        }
    };

    const availableEquipment = equipmentList.filter(eq =>
        eq.lab_id == formData.lab_id && eq.availability === 'available'
    );

    const toggleEquipment = (id) => {
        setFormData(prev => ({
            ...prev,
            selected_equipment: prev.selected_equipment.includes(id)
                ? prev.selected_equipment.filter(x => x !== id)
                : [...prev.selected_equipment, id]
        }));
    };

    return (
        <LecturerLayout title="My Bookings">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">My Lab Bookings</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition shadow-lg"
                >
                    <Plus size={16} className="inline mr-2" /> Book Lab
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? <div className="p-8 text-center"><Loader2 className="animate-spin inline text-orange-500" /></div> :
                    bookings.length === 0 ? <div className="p-8 text-center text-gray-500">No bookings found.</div> : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 font-bold text-gray-600">
                                <tr>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Lab</th>
                                    <th className="px-6 py-4">Time</th>
                                    <th className="px-6 py-4">Equipment</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {bookings.map(b => (
                                    <tr key={b.lab_booking_id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium">{b.booking_date}</td>
                                        <td className="px-6 py-4">{b.lab?.lab_name}</td>
                                        <td className="px-6 py-4 text-xs font-mono">{b.start_time.slice(0, 5)} - {b.end_time.slice(0, 5)}</td>
                                        <td className="px-6 py-4">
                                            {b.lab_booking_equipment?.map((e, i) => (
                                                <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded border border-blue-100 mr-1">
                                                    {e.equipment?.name}
                                                </span>
                                            ))}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => handleCancel(b)} className="text-red-600 hover:bg-red-50 p-2 rounded">
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-center mb-4 border-b pb-4">
                            <h3 className="font-bold text-lg text-orange-700">Book extra lab session</h3>
                            <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleCreateBooking} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Lab</label>
                                <select
                                    required
                                    className="w-full border rounded-lg p-2 focus:ring-orange-500"
                                    onChange={e => setFormData({ ...formData, lab_id: e.target.value, selected_equipment: [] })}
                                >
                                    <option value="">Select Lab</option>
                                    {labs.map(l => <option key={l.lab_id} value={l.lab_id}>{l.lab_name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full border rounded-lg p-2 focus:ring-orange-500"
                                    onChange={e => setFormData({ ...formData, booking_date: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Start Time</label>
                                    <input type="time" required className="w-full border rounded-lg p-2 focus:ring-orange-500" onChange={e => setFormData({ ...formData, start_time: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">End Time</label>
                                    <input type="time" required className="w-full border rounded-lg p-2 focus:ring-orange-500" onChange={e => setFormData({ ...formData, end_time: e.target.value })} />
                                </div>
                            </div>

                            {formData.lab_id && (
                                <div>
                                    <label className="block text-sm font-medium mb-2">Select Equipment</label>
                                    <div className="max-h-32 overflow-y-auto border rounded-lg p-2 bg-gray-50">
                                        {availableEquipment.length === 0 ? <p className="text-xs text-gray-400 text-center">None Available</p> :
                                            availableEquipment.map(eq => (
                                                <div key={eq.equipment_id} className="flex items-center gap-2 mb-1">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.selected_equipment.includes(eq.equipment_id)}
                                                        onChange={() => toggleEquipment(eq.equipment_id)}
                                                    />
                                                    <span className="text-sm">{eq.name}</span>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-orange-600 text-white py-2.5 rounded-lg font-bold hover:bg-orange-700 disabled:opacity-50"
                            >
                                {submitting ? <Loader2 className="animate-spin mx-auto" /> : 'Confirm Booking'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </LecturerLayout>
    );
};

export default LecturerBooking;
