import React, { useState, useEffect } from 'react';
import {
    Shield,
    Mail,
    Globe,
    Plus,
    Trash2,
    Loader2,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    X
} from 'lucide-react';

const SecurityPanel = () => {
    const [blocked, setBlocked] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [actionLoading, setActionLoading] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newBlock, setNewBlock] = useState({ type: 'email', value: '', reason: '' });

    useEffect(() => {
        fetchBlocked();
    }, [typeFilter, pagination.page]);

    const fetchBlocked = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams({
                page: pagination.page,
                limit: 10,
                ...(typeFilter && { type: typeFilter })
            });

            const res = await fetch(`/api/admin/blocked?${params}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setBlocked(data.data);
                setPagination(prev => ({ ...prev, ...data.pagination }));
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch blocked entities');
        } finally {
            setLoading(false);
        }
    };

    const handleBlock = async () => {
        if (!newBlock.value) {
            alert('Please enter a value to block');
            return;
        }

        setActionLoading('new');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/admin/blocked', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newBlock)
            });

            const data = await res.json();
            if (data.success) {
                setBlocked([data.data, ...blocked]);
                setShowAddModal(false);
                setNewBlock({ type: 'email', value: '', reason: '' });
                setPagination(prev => ({ ...prev, total: prev.total + 1 }));
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error('Failed to block');
        } finally {
            setActionLoading(null);
        }
    };

    const handleUnblock = async (id) => {
        if (!window.confirm('Are you sure you want to unblock this entity?')) return;

        setActionLoading(id);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/admin/blocked/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (data.success) {
                setBlocked(blocked.filter(b => b._id !== id));
                setPagination(prev => ({ ...prev, total: prev.total - 1 }));
            }
        } catch (err) {
            console.error('Failed to unblock');
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Security</h1>
                    <p className="text-gray-500">Block abusive emails and IPs</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Block New Entity
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                            <Shield className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{pagination.total}</p>
                            <p className="text-sm text-gray-500">Total Blocked</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                            <Mail className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">
                                {blocked.filter(b => b.type === 'email').length}
                            </p>
                            <p className="text-sm text-gray-500">Blocked Emails</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Globe className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">
                                {blocked.filter(b => b.type === 'ip').length}
                            </p>
                            <p className="text-sm text-gray-500">Blocked IPs</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex gap-4">
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Types</option>
                        <option value="email">Email</option>
                        <option value="ip">IP Address</option>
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
                ) : blocked.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No blocked entities</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Value</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Reason</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Blocked By</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {blocked.map((item) => (
                                        <tr key={item._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${item.type === 'email'
                                                        ? 'bg-orange-100 text-orange-700'
                                                        : 'bg-purple-100 text-purple-700'
                                                    }`}>
                                                    {item.type === 'email' ? <Mail className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                                                    {item.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-mono text-sm text-gray-900">{item.value}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600">{item.reason || '-'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-700">{item.blockedByName}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-500">
                                                    {new Date(item.createdAt).toLocaleDateString()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end">
                                                    <button
                                                        onClick={() => handleUnblock(item._id)}
                                                        disabled={actionLoading === item._id}
                                                        className="p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                                                        title="Unblock"
                                                    >
                                                        {actionLoading === item._id ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <Trash2 className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                            <p className="text-sm text-gray-500">
                                Showing {blocked.length} of {pagination.total} entries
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

            {/* Add Block Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Block New Entity</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select
                                    value={newBlock.type}
                                    onChange={(e) => setNewBlock(prev => ({ ...prev, type: e.target.value }))}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="email">Email Address</option>
                                    <option value="ip">IP Address</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {newBlock.type === 'email' ? 'Email Address' : 'IP Address'}
                                </label>
                                <input
                                    type="text"
                                    value={newBlock.value}
                                    onChange={(e) => setNewBlock(prev => ({ ...prev, value: e.target.value }))}
                                    placeholder={newBlock.type === 'email' ? 'spam@example.com' : '192.168.1.1'}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
                                <input
                                    type="text"
                                    value={newBlock.reason}
                                    onChange={(e) => setNewBlock(prev => ({ ...prev, reason: e.target.value }))}
                                    placeholder="Spam, abuse, etc."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBlock}
                                disabled={actionLoading === 'new'}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                            >
                                {actionLoading === 'new' && <Loader2 className="w-4 h-4 animate-spin" />}
                                Block
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SecurityPanel;
