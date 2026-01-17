import React, { useState, useEffect } from 'react';
import {
    Search,
    Calendar,
    Clock,
    User,
    Stethoscope,
    X,
    CalendarClock,
    Loader2,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    XCircle
} from 'lucide-react';

const AppointmentManagement = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [actionLoading, setActionLoading] = useState(null);
    const [rescheduleModal, setRescheduleModal] = useState(null);
    const [rescheduleData, setRescheduleData] = useState({ date: '', timeSlot: '' });

    const timeSlots = [
        '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
        '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
        '04:30 PM', '05:00 PM'
    ];

    useEffect(() => {
        fetchAppointments();
    }, [statusFilter, dateFilter, pagination.page]);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams({
                page: pagination.page,
                limit: 10,
                ...(statusFilter && { status: statusFilter }),
                ...(dateFilter && { date: dateFilter })
            });

            const res = await fetch(`/api/admin/appointments?${params}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setAppointments(data.data);
                setPagination(prev => ({ ...prev, ...data.pagination }));
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch appointments');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (appointmentId) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

        setActionLoading(appointmentId);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/admin/appointments/${appointmentId}/cancel`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ reason: 'Cancelled by admin' })
            });

            const data = await res.json();
            if (data.success) {
                setAppointments(appointments.map(a =>
                    a._id === appointmentId ? { ...a, status: 'cancelled' } : a
                ));
            }
        } catch (err) {
            console.error('Failed to cancel');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReschedule = async () => {
        if (!rescheduleData.date || !rescheduleData.timeSlot) {
            alert('Please select date and time');
            return;
        }

        setActionLoading(rescheduleModal._id);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/admin/appointments/${rescheduleModal._id}/reschedule`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(rescheduleData)
            });

            const data = await res.json();
            if (data.success) {
                setAppointments(appointments.map(a =>
                    a._id === rescheduleModal._id ? data.data : a
                ));
                setRescheduleModal(null);
                setRescheduleData({ date: '', timeSlot: '' });
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error('Failed to reschedule');
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            scheduled: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Clock },
            completed: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle },
            cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle }
        };
        return badges[status] || badges.scheduled;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Appointment Management</h1>
                <p className="text-gray-500">View and manage all appointments</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Status</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => { setDateFilter(''); setStatusFilter(''); }}
                            className="px-4 py-2 text-gray-600 hover:text-gray-900"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : error ? (
                    <div className="p-4 text-center text-red-600">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                        <p>{error}</p>
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No appointments found</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Patient</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Doctor</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date & Time</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                        <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {appointments.map((apt) => {
                                        const status = getStatusBadge(apt.status);
                                        const StatusIcon = status.icon;
                                        return (
                                            <tr key={apt._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium text-gray-900">{apt.patientName}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <Stethoscope className="w-4 h-4 text-gray-400" />
                                                        <span className="text-gray-700">{apt.doctorName}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm">
                                                        <p className="text-gray-900">{formatDate(apt.date)}</p>
                                                        <p className="text-gray-500">{apt.timeSlot}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-700 capitalize">{apt.category}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {apt.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {apt.status === 'scheduled' && (
                                                            <>
                                                                <button
                                                                    onClick={() => {
                                                                        setRescheduleModal(apt);
                                                                        setRescheduleData({ date: '', timeSlot: '' });
                                                                    }}
                                                                    disabled={actionLoading === apt._id}
                                                                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                                                                    title="Reschedule"
                                                                >
                                                                    <CalendarClock className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleCancel(apt._id)}
                                                                    disabled={actionLoading === apt._id}
                                                                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                                                    title="Cancel"
                                                                >
                                                                    {actionLoading === apt._id ? (
                                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                                    ) : (
                                                                        <X className="w-4 h-4" />
                                                                    )}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                            <p className="text-sm text-gray-500">
                                Showing {appointments.length} of {pagination.total} appointments
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                    disabled={pagination.page <= 1}
                                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <span className="text-sm text-gray-700">
                                    Page {pagination.page} of {pagination.pages}
                                </span>
                                <button
                                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                    disabled={pagination.page >= pagination.pages}
                                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Reschedule Modal */}
            {rescheduleModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Reschedule Appointment</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            Patient: {rescheduleModal.patientName} | Doctor: {rescheduleModal.doctorName}
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Date</label>
                                <input
                                    type="date"
                                    value={rescheduleData.date}
                                    onChange={(e) => setRescheduleData(prev => ({ ...prev, date: e.target.value }))}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Time Slot</label>
                                <select
                                    value={rescheduleData.timeSlot}
                                    onChange={(e) => setRescheduleData(prev => ({ ...prev, timeSlot: e.target.value }))}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select time</option>
                                    {timeSlots.map(slot => (
                                        <option key={slot} value={slot}>{slot}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setRescheduleModal(null)}
                                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReschedule}
                                disabled={actionLoading}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                            >
                                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                Reschedule
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppointmentManagement;
