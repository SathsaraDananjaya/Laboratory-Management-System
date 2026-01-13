import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import AdminLayout from '../../layouts/AdminLayout';
import { Search, Trash2, Edit2, Loader2, User, BookOpen, Shield, Plus, X } from 'lucide-react';

const AdminUserManagement = () => {
    const [activeTab, setActiveTab] = useState('students');
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        role: 'student',
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        department: 'ICT',
        registrationNumber: '',
        phone: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, [activeTab]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from(activeTab)
                .select('*')
                .order('first_name', { ascending: true });

            if (error) throw error;
            setUsers(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, idColumn) => {
        if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

        try {
            const { error } = await supabase
                .from(activeTab)
                .delete()
                .eq(idColumn, id);

            if (error) throw error;
            setUsers(users.filter(u => u[idColumn] !== id));
        } catch (err) {
            alert("Error deleting user: " + err.message);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEditClick = (user) => {
        setIsEditing(true);
        setCurrentUserId(user.student_id || user.lecturer_id || user.admin_id);

        let role = 'admin';
        if (user.student_id) role = 'student';
        else if (user.lecturer_id) role = 'lecturer';

        setFormData({
            role: role,
            email: user.email || '', // Note: Email might not be in the public table depending on schema, assuming it is or we tolerate empty
            password: '', // Password not editable here
            firstName: user.first_name,
            lastName: user.last_name,
            department: user.department || 'ICT',
            registrationNumber: user.registration_number || '',
            phone: user.phone_number || ''
        });
        setShowModal(true);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const table = activeTab; // 'students', 'lecturers', 'admins'
            const idColumn = table === 'students' ? 'student_id' : table === 'lecturers' ? 'lecturer_id' : 'admin_id';

            let updateData = {
                first_name: formData.firstName,
                last_name: formData.lastName,
                phone_number: formData.phone
            };

            if (table === 'students') {
                updateData.department = formData.department;
                updateData.registration_number = formData.registrationNumber;
            } else if (table === 'lecturers') {
                updateData.department = formData.department;
            }

            const { error } = await supabase
                .from(table)
                .update(updateData)
                .eq(idColumn, currentUserId);

            if (error) throw error;

            alert('User updated successfully!');
            setShowModal(false);
            resetForm();
            fetchUsers();

        } catch (error) {
            alert("Error updating user: " + error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            role: 'student',
            email: '',
            password: '',
            firstName: '',
            lastName: '',
            department: 'ICT',
            registrationNumber: '',
            phone: ''
        });
        setIsEditing(false);
        setCurrentUserId(null);
    };

    const handleFormSubmit = (e) => {
        if (isEditing) {
            handleUpdateUser(e);
        } else {
            handleAddUser(e);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await fetch('http://localhost:3000/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const contentType = response.headers.get("content-type");
            if (!response.ok) {
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    const errorResult = await response.json();
                    throw new Error(errorResult.error || "Failed to create user");
                } else {
                    const text = await response.text();
                    throw new Error(`Server Error: ${response.status} ${response.statusText}. Please check backend logs.`);
                }
            }

            const result = await response.json();

            alert('User created successfully!');
            setShowModal(false);
            setFormData({
                role: 'student',
                email: '',
                password: '',
                firstName: '',
                lastName: '',
                department: 'ICT',
                registrationNumber: '',
                phone: ''
            });

            // Refresh list if current tab matches created role (mapping role to tab name)
            const roleToTab = { 'student': 'students', 'lecturer': 'lecturers', 'admin': 'admins' };
            if (activeTab === roleToTab[formData.role]) {
                fetchUsers();
            } else {
                setActiveTab(roleToTab[formData.role]);
            }

        } catch (error) {
            alert(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.last_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
            title="User Management"
            action={
                <div className="flex gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 text-sm"
                        />
                    </div>
                    <button
                        onClick={() => { resetForm(); setShowModal(true); }}
                        className="bg-navy-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-navy-800 transition-colors flex items-center gap-2 shadow-lg shadow-navy-900/20"
                    >
                        <Plus size={18} /> Add User
                    </button>
                </div>
            }
        >
            <div className="mb-6 flex flex-wrap gap-4">
                <TabButton value="students" label="Students" icon={User} />
                <TabButton value="lecturers" label="Lecturers" icon={BookOpen} />
                <TabButton value="admins" label="Admins" icon={Shield} />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-bold border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Department</th>
                                {activeTab === 'students' && <th className="px-6 py-4">Reg. Number</th>}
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
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.student_id || user.lecturer_id || user.admin_id || Math.random()} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {user.first_name} {user.last_name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {user.department || '-'}
                                        </td>
                                        {activeTab === 'students' && (
                                            <td className="px-6 py-4 text-gray-500 font-mono">
                                                {user.registration_number}
                                            </td>
                                        )}
                                        <td className="px-6 py-4 text-right flex justify-end gap-2">
                                            <button
                                                onClick={() => handleEditClick(user)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.student_id || user.lecturer_id || user.admin_id, activeTab === 'students' ? 'student_id' : activeTab === 'lecturers' ? 'lecturer_id' : 'admin_id')}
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

            {/* Add User Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-navy-900">{isEditing ? 'Edit User' : 'Add New User'}</h3>
                            <button onClick={() => { setShowModal(false); resetForm(); }} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                    disabled={isEditing}
                                    className={`w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${isEditing ? 'bg-gray-100' : ''}`}
                                >
                                    <option value="student">Student</option>
                                    <option value="lecturer">Lecturer</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            {!isEditing && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            required
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        required
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        required
                                        value={formData.lastName}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>



                            {(formData.role === 'student' || formData.role === 'lecturer') && (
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
                            )}

                            {formData.role === 'student' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Registration Number</label>
                                    <input
                                        type="text"
                                        name="registrationNumber"
                                        required
                                        value={formData.registrationNumber}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-navy-900 text-white py-2.5 rounded-lg font-bold text-sm hover:bg-navy-800 transition-colors shadow-lg shadow-navy-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? <Loader2 className="animate-spin mx-auto" size={20} /> : (isEditing ? 'Update User' : 'Create User')}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminUserManagement;
