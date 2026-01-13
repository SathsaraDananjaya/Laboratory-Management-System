import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import AdminLayout from '../../layouts/AdminLayout';
import { Search, Trash2, Calendar, Clock, Plus, X, User, FlaskConical, Wrench, Loader2 } from 'lucide-react';

const AdminBookingManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Dropdown Data
    const [students, setStudents] = useState([]);
    const [labs, setLabs] = useState([]);
    const [equipmentList, setEquipmentList] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        student_id: '',
        lab_id: '',
        booking_date: '',
        start_time: '',
        end_time: '',
        selected_equipment: [] // Array of IDs
    });

    useEffect(() => {
        fetchBookings();
        fetchDropdowns();
    }, []);

    const fetchDropdowns = async () => {
        try {
            const { data: sData } = await supabase.from('students').select('student_id, first_name, last_name, registration_number');
            const { data: lData } = await supabase.from('labs').select('lab_id, lab_name');
            const { data: eData } = await supabase.from('equipment').select('equipment_id, name, lab_id, availability');

            setStudents(sData || []);
            setLabs(lData || []);
            setEquipmentList(eData || []);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchBookings = async () => {
        setLoading(true);
        try {
            // Fetch bookings with related data
            // Note: complex join to get equipment names via lab_booking_equipment might require multiple queries or a view
            // For now, let's fetch basic booking info + student + lab
            const { data, error } = await supabase
                .from('lab_bookings')
                .select(`
                    *,
                    students (first_name, last_name, registration_number),
                    lecturers (first_name, last_name),
                    labs (lab_name),
                    lab_booking_equipment (
                        equipment (name)
                    )
                `)
                .order('booking_date', { ascending: false });

            if (error) throw error;
            setBookings(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (booking) => {
        if (!window.confirm("Are you sure you want to cancel this booking? This will free up the associated equipment.")) return;

        try {
            // 1. Identify Equipment to free up
            // We need to fetch the equipment IDs for this booking first if not fully loaded
            const { data: bookedEq } = await supabase
                .from('lab_booking_equipment')
                .select('equipment_id')
                .eq('lab_booking_id', booking.lab_booking_id);

            const equipmentIds = bookedEq.map(be => be.equipment_id);

            // 2. Delete Booking (Cascade should delete lab_booking_equipment rows, but NOT update equipment status automatically)
            const { error: deleteError } = await supabase
                .from('lab_bookings')
                .delete()
                .eq('lab_booking_id', booking.lab_booking_id);

            if (deleteError) throw deleteError;

            // 3. Update Equipment Status to 'available'
            if (equipmentIds.length > 0) {
                await supabase
                    .from('equipment')
                    .update({ availability: 'available' })
                    .in('equipment_id', equipmentIds);
            }

            // 4. Refund/Update UI
            setBookings(bookings.filter(b => b.lab_booking_id !== booking.lab_booking_id));
            alert("Booking cancelled and equipment marked as available.");
            fetchDropdowns(); // Refresh availability statuses

        } catch (err) {
            alert("Error cancelling booking: " + err.message);
        }
    };

    const handleCreateBooking = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            // 1. Validate against Lecture Schedule
            const dayOfWeek = new Date(formData.booking_date).toLocaleDateString('en-US', { weekday: 'long' });

            const { data: lectures, error: lectureError } = await supabase
                .from('lab_lectures')
                .select('start_time, end_time')
                .eq('lab_id', formData.lab_id)
                .eq('weekday', dayOfWeek)
                .eq('this_week_status', 'confirmed');

            if (lectureError) throw lectureError;

            // Check overlap
            const requestStart = formData.start_time;
            const requestEnd = formData.end_time;

            const hasConflict = lectures.some(lecture => {
                return (requestStart < lecture.end_time) && (requestEnd > lecture.start_time);
            });

            if (hasConflict) {
                throw new Error(`Cannot book! There is a lecture scheduled in this lab on ${dayOfWeek} during this time.`);
            }

            // 2. Create Booking
            const { data: bookingData, error: bookingError } = await supabase
                .from('lab_bookings')
                .insert([{
                    student_id: formData.student_id,
                    lab_id: formData.lab_id,
                    booking_date: formData.booking_date,
                    start_time: formData.start_time,
                    end_time: formData.end_time
                }])
                .select()
                .single();

            if (bookingError) throw bookingError;

            const newBookingId = bookingData.lab_booking_id;

            // 2. Assign Equipment (if any)
            if (formData.selected_equipment.length > 0) {
                const equipmentInserts = formData.selected_equipment.map(eqId => ({
                    lab_booking_id: newBookingId,
                    equipment_id: eqId
                }));

                const { error: eqError } = await supabase
                    .from('lab_booking_equipment')
                    .insert(equipmentInserts);

                if (eqError) throw eqError;

                // 3. AUTO-UPDATE Availability to 'booked'
                await supabase
                    .from('equipment')
                    .update({ availability: 'booked' })
                    .in('equipment_id', formData.selected_equipment);
            }

            alert("Booking created successfully!");
            setShowModal(false);
            setFormData({
                student_id: '', lab_id: '', booking_date: '', start_time: '', end_time: '', selected_equipment: []
            });
            fetchBookings();
            fetchDropdowns();

        } catch (error) {
            alert("Error creating booking: " + error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const toggleEquipmentSelection = (eqId) => {
        setFormData(prev => {
            const current = prev.selected_equipment;
            if (current.includes(eqId)) {
                return { ...prev, selected_equipment: current.filter(id => id !== eqId) };
            } else {
                return { ...prev, selected_equipment: [...current, eqId] };
            }
        });
    };

    // Filter equipment by selected Lab
    const availableEquipmentForLab = equipmentList.filter(eq =>
        eq.lab_id == formData.lab_id && eq.availability === 'available'
    );

    const filteredBookings = bookings.filter(b =>
        b.students?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.students?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.lecturers?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.lecturers?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.labs?.lab_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AdminLayout
            title="Booking Management"
            action={
                <div className="flex gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search bookings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 text-sm"
                        />
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-navy-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors flex items-center gap-2 shadow-lg shadow-navy-900/20"
                    >
                        <Plus size={18} /> New Booking
                    </button>
                </div>
            }
        >
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-bold border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Date/Time</th>
                                <th className="px-6 py-4">Booked By</th>
                                <th className="px-6 py-4">Lab</th>
                                <th className="px-6 py-4">Equipment</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        <div className="flex justify-center items-center gap-2">
                                            <Loader2 className="animate-spin" size={20} /> Loading...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredBookings.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        No bookings found.
                                    </td>
                                </tr>
                            ) : (
                                filteredBookings.map((booking) => (
                                    <tr key={booking.lab_booking_id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-gray-900">
                                            <div className="flex items-center gap-2 font-medium">
                                                <Calendar size={14} className="text-gray-400" />
                                                {booking.booking_date}
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                                <Clock size={14} />
                                                {booking.start_time} - {booking.end_time}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {booking.students ? (
                                                <>
                                                    <div className="font-medium text-gray-900">
                                                        {booking.students.first_name} {booking.students.last_name}
                                                    </div>
                                                    <div className="text-xs text-gray-500 font-mono">
                                                        {booking.students.registration_number}
                                                    </div>
                                                </>
                                            ) : booking.lecturers ? (
                                                <div className="font-medium text-gray-900">
                                                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-700 mr-2 border border-purple-200">
                                                        LECTURER
                                                    </span>
                                                    {booking.lecturers.first_name} {booking.lecturers.last_name}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">Unknown</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {booking.labs?.lab_name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {booking.lab_booking_equipment && booking.lab_booking_equipment.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {booking.lab_booking_equipment.map((be, idx) => (
                                                        <span key={idx} className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs border border-blue-100">
                                                            {be.equipment?.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">None</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleCancelBooking(booking)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors group"
                                                title="Cancel Booking"
                                            >
                                                <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Booking Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-navy-900">Create New Booking</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateBooking} className="p-6 space-y-4">

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
                                <select
                                    name="student_id"
                                    required
                                    value={formData.student_id}
                                    onChange={handleInputChange}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Student</option>
                                    {students.map(s => (
                                        <option key={s.student_id} value={s.student_id}>
                                            {s.first_name} {s.last_name} ({s.registration_number})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Lab</label>
                                <select
                                    name="lab_id"
                                    required
                                    value={formData.lab_id}
                                    onChange={(e) => {
                                        handleInputChange(e);
                                        // Reset equipment when lab changes
                                        setFormData(prev => ({ ...prev, selected_equipment: [], lab_id: e.target.value }));
                                    }}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Lab</option>
                                    {labs.map(l => (
                                        <option key={l.lab_id} value={l.lab_id}>{l.lab_name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        name="booking_date"
                                        required
                                        value={formData.booking_date}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
                                        <input
                                            type="time"
                                            name="start_time"
                                            required
                                            value={formData.start_time}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
                                        <input
                                            type="time"
                                            name="end_time"
                                            required
                                            value={formData.end_time}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {formData.lab_id && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Equipment (Optional)</label>
                                    <div className="border border-gray-200 rounded-lg p-3 max-h-32 overflow-y-auto bg-gray-50">
                                        {availableEquipmentForLab.length === 0 ? (
                                            <p className="text-gray-400 text-xs text-center">No available equipment in this lab.</p>
                                        ) : (
                                            availableEquipmentForLab.map(eq => (
                                                <div key={eq.equipment_id} className="flex items-center mb-2 last:mb-0">
                                                    <input
                                                        type="checkbox"
                                                        id={`eq-${eq.equipment_id}`}
                                                        checked={formData.selected_equipment.includes(eq.equipment_id)}
                                                        onChange={() => toggleEquipmentSelection(eq.equipment_id)}
                                                        className="h-4 w-4 text-navy-900 focus:ring-blue-500 border-gray-300 rounded"
                                                    />
                                                    <label htmlFor={`eq-${eq.equipment_id}`} className="ml-2 block text-sm text-gray-700 cursor-pointer select-none">
                                                        {eq.name}
                                                    </label>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Selected equipment will be marked as "Booked".
                                    </p>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-navy-900 text-white py-2.5 rounded-lg font-bold text-sm hover:bg-navy-800 transition-colors shadow-lg shadow-navy-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Confirm Booking'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminBookingManagement;
