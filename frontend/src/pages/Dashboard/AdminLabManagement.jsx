import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import AdminLayout from '../../layouts/AdminLayout';
import { Search, Trash2, Edit2, Loader2, FlaskConical, Wrench, Plus, X, CheckCircle, XCircle } from 'lucide-react';

const AdminLabManagement = () => {
    const [activeTab, setActiveTab] = useState('labs'); // 'labs' or 'equipment'
    const [loading, setLoading] = useState(false);
    const [dataList, setDataList] = useState([]);
    const [labsList, setLabsList] = useState([]); // For dropdown
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null); // If null, it's add mode
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        // Common
        name: '',
        // Lab specific
        department: 'ICT',
        location: '',
        // Equipment specific
        description: '',
        availability: 'available',
        lab_id: '' // New field for equipment
    });

    useEffect(() => {
        fetchData();
        fetchLabsList(); // Always fetch list of labs for dropdowns
    }, [activeTab]);

    const fetchLabsList = async () => {
        try {
            const { data } = await supabase.from('labs').select('lab_id, lab_name');
            setLabsList(data || []);
        } catch (err) {
            console.error("Error fetching labs list:", err);
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const table = activeTab === 'labs' ? 'labs' : 'equipment';
            const sortCol = activeTab === 'labs' ? 'lab_name' : 'name';

            let query = supabase.from(table).select('*').order(sortCol, { ascending: true });

            // If fetching equipment, join with labs to get lab_name
            if (activeTab === 'equipment') {
                query = supabase
                    .from('equipment')
                    .select('*, labs(lab_name)')
                    .order('name', { ascending: true });
            }

            const { data, error } = await query;

            if (error) throw error;
            setDataList(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this item?")) return;

        try {
            const table = activeTab === 'labs' ? 'labs' : 'equipment';
            const idCol = activeTab === 'labs' ? 'lab_id' : 'equipment_id';

            const { error } = await supabase
                .from(table)
                .delete()
                .eq(idCol, id);

            if (error) throw error;
            setDataList(dataList.filter(item => item[idCol] !== id));
        } catch (err) {
            alert("Error deleting: " + err.message);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openModal = (item = null) => {
        setEditingItem(item);
        if (item) {
            // Edit Mode
            if (activeTab === 'labs') {
                setFormData({
                    name: item.lab_name,
                    department: item.department,
                    location: item.location || '',
                    description: '', availability: 'available', lab_id: ''
                });
            } else {
                setFormData({
                    name: item.name,
                    description: item.description || '',
                    availability: item.availability,
                    lab_id: item.lab_id || '',
                    department: 'ICT', location: ''
                });
            }
        } else {
            // Add Mode
            setFormData({
                name: '',
                department: 'ICT',
                location: '',
                description: '',
                availability: 'available',
                lab_id: labsList.length > 0 ? labsList[0].lab_id : '' // Default to first lab
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const table = activeTab === 'labs' ? 'labs' : 'equipment';
            const idCol = activeTab === 'labs' ? 'lab_id' : 'equipment_id';

            let payload = {};
            if (activeTab === 'labs') {
                payload = {
                    lab_name: formData.name,
                    department: formData.department,
                    location: formData.location
                };
            } else {
                if (!formData.lab_id) throw new Error("Please select a laboratory.");
                payload = {
                    name: formData.name,
                    description: formData.description,
                    availability: formData.availability,
                    lab_id: formData.lab_id
                };
            }

            let error;
            if (editingItem) {
                const { error: updateError } = await supabase
                    .from(table)
                    .update(payload)
                    .eq(idCol, editingItem[idCol]);
                error = updateError;
            } else {
                const { error: insertError } = await supabase
                    .from(table)
                    .insert([payload]);
                error = insertError;
            }

            if (error) throw error;

            alert(`${activeTab === 'labs' ? 'Lab' : 'Equipment'} saved successfully!`);
            setShowModal(false);
            fetchData();

        } catch (error) {
            alert(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const toggleAvailability = async (item) => {
        try {
            const newStatus = item.availability === 'available' ? 'booked' : 'available';
            const { error } = await supabase
                .from('equipment')
                .update({ availability: newStatus })
                .eq('equipment_id', item.equipment_id);

            if (error) throw error;

            // Optimistic update
            setDataList(dataList.map(i =>
                i.equipment_id === item.equipment_id ? { ...i, availability: newStatus } : i
            ));
        } catch (error) {
            alert("Error updating status: " + error.message);
        }
    };

    const filteredData = dataList.filter(item => {
        const search = searchTerm.toLowerCase();
        if (activeTab === 'labs') {
            return (item.lab_name?.toLowerCase() || '').includes(search) ||
                (item.department?.toLowerCase() || '').includes(search);
        } else {
            return (item.name?.toLowerCase() || '').includes(search) ||
                (item.description?.toLowerCase() || '').includes(search) ||
                (item.labs?.lab_name?.toLowerCase() || '').includes(search); // Search by Lab Name too
        }
    });

    const TabButton = ({ value, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(value)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === value
                ? 'bg-navy-900 text-white shadow-md'
                : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                }`}
        >
            <Icon size={18} />
            <span>{label}</span>
        </button>
    );

    return (
        <AdminLayout
            title="Labs & Equipment"
            action={
                <div className="flex gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder={`Search ${activeTab}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 text-sm"
                        />
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-navy-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors flex items-center gap-2 shadow-lg shadow-navy-900/20"
                    >
                        <Plus size={18} /> Add {activeTab === 'labs' ? 'Lab' : 'Item'}
                    </button>
                </div>
            }
        >
            <div className="mb-6 flex flex-wrap gap-4">
                <TabButton value="labs" label="Laboratories" icon={FlaskConical} />
                <TabButton value="equipment" label="Equipment" icon={Wrench} />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-bold border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                {activeTab === 'labs' && <th className="px-6 py-4">Department</th>}
                                {activeTab === 'labs' && <th className="px-6 py-4">Location</th>}
                                {activeTab === 'equipment' && <th className="px-6 py-4">Lab</th>}
                                {activeTab === 'equipment' && <th className="px-6 py-4">Description</th>}
                                {activeTab === 'equipment' && <th className="px-6 py-4">Status</th>}
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                                        <div className="flex justify-center items-center gap-2">
                                            <Loader2 className="animate-spin" size={20} /> Loading...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                                        No items found.
                                    </td>
                                </tr>
                            ) : (
                                filteredData.map((item) => (
                                    <tr key={item.lab_id || item.equipment_id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {activeTab === 'labs' ? item.lab_name : item.name}
                                        </td>

                                        {activeTab === 'labs' && (
                                            <>
                                                <td className="px-6 py-4 text-gray-500">{item.department}</td>
                                                <td className="px-6 py-4 text-gray-500">{item.location}</td>
                                            </>
                                        )}

                                        {activeTab === 'equipment' && (
                                            <>
                                                <td className="px-6 py-4 text-blue-600 font-medium">
                                                    {item.labs?.lab_name || 'Unassigned'}
                                                </td>
                                                <td className="px-6 py-4 text-gray-500 max-w-xs truncate">{item.description || '-'}</td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => toggleAvailability(item)}
                                                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${item.availability === 'available' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                                                    >
                                                        {item.availability === 'available' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                                        <span className="capitalize">{item.availability}</span>
                                                    </button>
                                                </td>
                                            </>
                                        )}

                                        <td className="px-6 py-4 text-right flex justify-end gap-2">
                                            <button
                                                onClick={() => openModal(item)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.lab_id || item.equipment_id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-navy-900">
                                {editingItem ? 'Edit' : 'Add'} {activeTab === 'labs' ? 'Lab' : 'Equipment'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder={activeTab === 'labs' ? "e.g., Computer Lab 1" : "e.g., Oscilloscope"}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {activeTab === 'labs' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                        <select
                                            name="department"
                                            value={formData.department}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="ICT">ICT</option>
                                            <option value="IAT">IAT</option>
                                            <option value="ET">ET</option>
                                            <option value="AT">AT</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                        <input
                                            type="text"
                                            name="location"
                                            value={formData.location}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Building A, Room 102"
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </>
                            )}

                            {activeTab === 'equipment' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Assign Lab</label>
                                        <select
                                            name="lab_id"
                                            required
                                            value={formData.lab_id}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select a Lab</option>
                                            {labsList.map(lab => (
                                                <option key={lab.lab_id} value={lab.lab_id}>
                                                    {lab.lab_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            rows="3"
                                            placeholder="Optional details..."
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        ></textarea>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                        <select
                                            name="availability"
                                            value={formData.availability}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="available">Available</option>
                                            <option value="booked">Booked/Unavailable</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-navy-900 text-white py-2.5 rounded-lg font-bold text-sm hover:bg-navy-800 transition-colors shadow-lg shadow-navy-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? <Loader2 className="animate-spin mx-auto" size={20} /> : (editingItem ? 'Save Changes' : 'Create')}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminLabManagement;
