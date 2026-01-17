import React, { useState, useEffect } from 'react';
import {
    BarChart3,
    Users,
    Calendar,
    Stethoscope,
    TrendingUp,
    TrendingDown,
    Loader2,
    AlertCircle,
    ArrowUp,
    ArrowDown
} from 'lucide-react';

const Reports = () => {
    const [activeTab, setActiveTab] = useState('appointments');
    const [period, setPeriod] = useState('month');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    useEffect(() => {
        fetchReport();
    }, [activeTab, period]);

    const fetchReport = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const endpoint = `/api/admin/reports/${activeTab}?period=${period}`;
            const res = await fetch(endpoint, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await res.json();

            if (result.success) {
                setData(result.data);
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to load report');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'appointments', label: 'Appointments', icon: Calendar },
        { id: 'users', label: 'User Growth', icon: Users },
        { id: 'doctors', label: 'Doctor Performance', icon: Stethoscope }
    ];

    const StatCard = ({ label, value, trend, color }) => (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <div className="flex items-end justify-between mt-2">
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                {trend !== undefined && (
                    <div className={`flex items-center text-sm ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trend >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
        </div>
    );

    const BarChartSimple = ({ data, label, maxValue }) => {
        const max = maxValue || Math.max(...data.map(d => d.count || d.total || 0), 1);
        return (
            <div className="space-y-2">
                {data.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <span className="w-24 text-sm text-gray-600 truncate">{item._id || item.label}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                            <div
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full flex items-center justify-end pr-2"
                                style={{ width: `${((item.count || item.total || 0) / max) * 100}%`, minWidth: '30px' }}
                            >
                                <span className="text-xs text-white font-medium">{item.count || item.total}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderAppointmentReport = () => (
        <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total" value={data.summary.total} color="text-gray-900" />
                <StatCard label="Scheduled" value={data.summary.scheduled} color="text-blue-600" />
                <StatCard label="Completed" value={data.summary.completed} color="text-green-600" />
                <StatCard label="Cancelled" value={data.summary.cancelled} color="text-red-600" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* By Category */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">By Category</h3>
                    {data.byCategory.length > 0 ? (
                        <BarChartSimple data={data.byCategory} />
                    ) : (
                        <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                </div>

                {/* Daily Trend */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Daily Trend</h3>
                    {data.dailyData.length > 0 ? (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {data.dailyData.map((day, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100">
                                    <span className="text-sm text-gray-600">{day._id}</span>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm text-blue-600">{day.scheduled} scheduled</span>
                                        <span className="text-sm text-green-600">{day.completed} completed</span>
                                        <span className="text-sm text-red-600">{day.cancelled} cancelled</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                </div>
            </div>
        </div>
    );

    const renderUserReport = () => (
        <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total Users" value={data.summary.totalUsers} color="text-gray-900" />
                <StatCard label="New Users" value={data.summary.newUsers} color="text-blue-600" />
                <StatCard label="Active Users" value={data.summary.activeUsers} color="text-green-600" />
                <StatCard label="Growth Rate" value={`${data.summary.growthRate}%`} color="text-purple-600" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* By Role */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Users by Role</h3>
                    {data.byRole.length > 0 ? (
                        <BarChartSimple data={data.byRole} />
                    ) : (
                        <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                </div>

                {/* Daily Registrations */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Daily Registrations</h3>
                    {data.dailyRegistrations.length > 0 ? (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {data.dailyRegistrations.map((day, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100">
                                    <span className="text-sm text-gray-600">{day._id}</span>
                                    <span className="font-medium text-gray-900">{day.count} new users</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-8">No registrations in this period</p>
                    )}
                </div>
            </div>
        </div>
    );

    const renderDoctorReport = () => (
        <div className="space-y-6">
            {/* Approval Stats */}
            <div className="grid grid-cols-3 gap-4">
                <StatCard label="Approved" value={data.approvalStats.approved || 0} color="text-green-600" />
                <StatCard label="Pending" value={data.approvalStats.pending || 0} color="text-yellow-600" />
                <StatCard label="Rejected" value={data.approvalStats.rejected || 0} color="text-red-600" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Doctors */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Top Doctors by Appointments</h3>
                    {data.topDoctors.length > 0 ? (
                        <div className="space-y-3">
                            {data.topDoctors.map((doctor, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                                            {i + 1}
                                        </span>
                                        <span className="font-medium text-gray-900">{doctor.doctorName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500">{doctor.totalAppointments} appointments</span>
                                        <span className="text-xs text-green-600">({doctor.completed} completed)</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                </div>

                {/* By Category */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Appointments by Specialty</h3>
                    {data.byCategory.length > 0 ? (
                        <BarChartSimple data={data.byCategory} />
                    ) : (
                        <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="text-gray-500">View performance metrics and insights</p>
                </div>
                <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="week">Last 7 Days</option>
                    <option value="month">Last 30 Days</option>
                    <option value="year">Last Year</option>
                </select>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl border border-gray-200 p-1 inline-flex">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === tab.id
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : error ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                </div>
            ) : data ? (
                <>
                    {activeTab === 'appointments' && renderAppointmentReport()}
                    {activeTab === 'users' && renderUserReport()}
                    {activeTab === 'doctors' && renderDoctorReport()}
                </>
            ) : null}
        </div>
    );
};

export default Reports;
