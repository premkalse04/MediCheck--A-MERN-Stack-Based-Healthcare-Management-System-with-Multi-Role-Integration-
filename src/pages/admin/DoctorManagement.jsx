import React, { useState, useEffect } from 'react';
import {
    Search,
    UserCheck,
    UserX,
    Loader2,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    XCircle,
    Clock
} from 'lucide-react';

const DoctorManagement = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchDoctors();
    }, [search, statusFilter, pagination.page]);

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams({
                page: pagination.page,
                limit: 10,
                ...(search && { search }),
                ...(statusFilter && { approvalStatus: statusFilter })
            });

            const res = await fetch(`/api/admin/doctors?${params}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setDoctors(data.data);
                setPagination(prev => ({ ...prev, ...data.pagination }));
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch doctors');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (doctorId) => {
        setActionLoading(doctorId);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/admin/doctors/${doctorId}/approve`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (data.success) {
                setDoctors(doctors.map(d => d._id === doctorId ? { ...d, approvalStatus: 'approved', isActive: true } : d));
            }
        } catch (err) {
            console.error('Failed to approve');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (doctorId) => {
        setActionLoading(doctorId);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/admin/doctors/${doctorId}/reject`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ reason: 'Rejected by admin' })
            });

            const data = await res.json();
            if (data.success) {
                setDoctors(doctors.map(d => d._id === doctorId ? { ...d, approvalStatus: 'rejected', isActive: false } : d));
            }
        } catch (err) {
            console.error('Failed to reject');
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: Clock },
            approved: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle },
            rejected: { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle }
        };
        return badges[status] || badges.pending;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Doctor Management</h1>
                <p className="text-gray-500">Approve and manage doctor profiles</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search doctors..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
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
                ) : doctors.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <p>No doctors found</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Doctor</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                                        <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {doctors.map((doctor) => {
                                        const status = getStatusBadge(doctor.approvalStatus);
                                        const StatusIcon = status.icon;
                                        return (
                                            <tr key={doctor._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                                                            {doctor.name?.charAt(0) || 'D'}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">{doctor.name}</p>
                                                            <p className="text-sm text-gray-500">{doctor.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-700 capitalize">
                                                        {doctor.category || 'Not set'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {doctor.approvalStatus || 'Pending'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(doctor.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {doctor.approvalStatus !== 'approved' && (
                                                            <button
                                                                onClick={() => handleApprove(doctor._id)}
                                                                disabled={actionLoading === doctor._id}
                                                                className="p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                                                                title="Approve"
                                                            >
                                                                {actionLoading === doctor._id ? (
                                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                                ) : (
                                                                    <UserCheck className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                        )}
                                                        {doctor.approvalStatus !== 'rejected' && (
                                                            <button
                                                                onClick={() => handleReject(doctor._id)}
                                                                disabled={actionLoading === doctor._id}
                                                                className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                                                title="Reject"
                                                            >
                                                                <UserX className="w-4 h-4" />
                                                            </button>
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
                                Showing {doctors.length} of {pagination.total} doctors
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
        </div>
    );
};

export default DoctorManagement;
