import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import AdminLayout from '../../layouts/AdminLayout';
import { FileText, BarChart, Download, ChevronRight, Loader2, Users, FlaskConical, Wrench, Shield, BookOpen } from 'lucide-react';

const AdminReports = () => {
    const [activeCategory, setActiveCategory] = useState(0);
    const [activeReport, setActiveReport] = useState(null);
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);

    const categories = [
        {
            id: 'users', label: 'User & Academic', icon: Users, reports: [
                { id: 'report_students_by_dept', label: 'Students by Department', desc: 'Count of students in each department' },
                { id: 'report_lecturers_by_dept', label: 'Lecturers by Department', desc: 'Count of lecturers in each department' },
                { id: 'report_student_activity', label: 'Student Booking Activity', desc: 'List of students and their booking counts' },
            ]
        },
        {
            id: 'lab', label: 'Lab Utilization', icon: FlaskConical, reports: [
                { id: 'report_lab_usage', label: 'Lab Usage Frequency', desc: 'Most used laboratories' },
                { id: 'report_daily_bookings', label: 'Daily Bookings', desc: 'Number of bookings per day' },
                { id: 'report_peak_hours', label: 'Peak Booking Hours', desc: 'Time slots with most activity' },
            ]
        },
        {
            id: 'lecturer', label: 'Lecturer & Teaching', icon: BookOpen, reports: [
                { id: 'report_lecturer_involvement', label: 'Lecturer Lab Involvement', desc: 'Supervised bookings per lecturer' },
                { id: 'report_weekly_timetable', label: 'Weekly Timetable', desc: 'Official lab lecture schedules' },
                { id: 'report_cancelled_lectures', label: 'Cancelled Labs', desc: 'Lectures marked as no_lecture' },
            ]
        },
        {
            id: 'equipment', label: 'Equipment & Resource', icon: Wrench, reports: [
                { id: 'report_equipment_availability', label: 'Equipment Availability', desc: 'Current status of all equipment' },
                { id: 'report_equipment_usage', label: 'Equipment Usage Frequency', desc: 'Most booked equipment' },
                { id: 'report_booking_equipment_log', label: 'Equipment Log', desc: 'Detailed log of equipment per booking' },
            ]
        },
        {
            id: 'compliance', label: 'Admin & Compliance', icon: Shield, reports: [
                { id: 'report_unsupervised_bookings', label: 'Unsupervised Bookings', desc: 'Bookings with no lecturer assigned' },
                { id: 'report_student_history', label: 'Student History', desc: 'Detailed booking history per student' },
                { id: 'report_dept_usage', label: 'Dept Lab Usage', desc: 'Total bookings aggregated by department' },
            ]
        }
    ];

    const generateReport = async (report) => {
        setActiveReport(report);
        setLoading(true);
        try {
            const { data, error } = await supabase.from(report.id).select('*');
            if (error) throw error;
            setReportData(data || []);
        } catch (error) {
            console.error(error);
            alert("Error generating report: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const downloadCSV = () => {
        if (!reportData.length) return;

        const headers = Object.keys(reportData[0]);
        const csvContent = [
            headers.join(','),
            ...reportData.map(row => headers.map(fieldName => JSON.stringify(row[fieldName], (_, value) => value === null ? '' : value)).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${activeReport.id}_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatHeader = (key) => {
        return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    return (
        <AdminLayout
            title="Reports & Analytics"
            action={
                activeReport && reportData.length > 0 && (
                    <button
                        onClick={downloadCSV}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                )
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">

                {/* Sidebar Categories */}
                <div className="space-y-6 lg:col-span-1 overflow-y-auto pr-2">
                    {categories.map((cat, idx) => (
                        <div key={cat.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div
                                className={`p-4 font-bold text-sm bg-gray-50 text-gray-700 flex items-center gap-2 cursor-pointer border-b border-gray-100`}
                                onClick={() => setActiveCategory(idx)}
                            >
                                <cat.icon size={18} className="text-navy-900" />
                                {cat.label}
                            </div>
                            <div className="divide-y divide-gray-50">
                                {cat.reports.map((rep) => (
                                    <button
                                        key={rep.id}
                                        onClick={() => generateReport(rep)}
                                        className={`w-full text-left p-4 hover:bg-blue-50 transition-colors flex items-center justify-between group ${activeReport?.id === rep.id ? 'bg-blue-50 border-l-4 border-navy-900' : ''}`}
                                    >
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">{rep.label}</div>
                                            <div className="text-xs text-gray-500 mt-0.5">{rep.desc}</div>
                                        </div>
                                        {activeReport?.id === rep.id && <ChevronRight size={16} className="text-navy-900" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Report Content */}
                <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                    {activeReport ? (
                        <>
                            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                    <FileText size={18} className="text-navy-900" />
                                    {activeReport.label}
                                </h3>
                                <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border border-gray-200">
                                    {reportData.length} records found
                                </span>
                            </div>

                            <div className="flex-1 overflow-auto p-0">
                                {loading ? (
                                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                        <Loader2 className="animate-spin mb-2" size={32} />
                                        <span>Generating Report...</span>
                                    </div>
                                ) : reportData.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
                                        <BarChart size={48} className="mb-4 opacity-20" />
                                        <p>No data found for this report.</p>
                                    </div>
                                ) : (
                                    <table className="w-full text-left text-sm border-collapse">
                                        <thead className="bg-white sticky top-0 shadow-sm z-10">
                                            <tr>
                                                <th className="px-6 py-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider w-12 text-center">#</th>
                                                {Object.keys(reportData[0]).map((key) => (
                                                    <th key={key} className="px-6 py-3 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                        {formatHeader(key)}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {reportData.map((row, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 text-center text-gray-400 text-xs">{idx + 1}</td>
                                                    {Object.values(row).map((val, i) => (
                                                        <td key={i} className="px-6 py-4 text-gray-700 whitespace-nowrap">
                                                            {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50">
                            <div className="bg-white p-4 rounded-full shadow-lg mb-6">
                                <BarChart size={48} className="text-navy-900" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Select a Report</h3>
                            <p className="max-w-md">Choose a report category from the sidebar to view detailed statistics and analytics about your lab ecosystem.</p>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminReports;
