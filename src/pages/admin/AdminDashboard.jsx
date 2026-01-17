import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Users,
    UserCog,
    Calendar,
    TrendingUp,
    Clock,
    AlertCircle,
    CheckCircle,
    XCircle,
    Loader2,
    ArrowRight,
    Activity
} from 'lucide-react';

const StatsCard = ({ title, value, icon: Icon, color, trend, link }) => (
    <Link
        to={link || '#'}
        className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all group"
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                {trend && (
                    <p className={`text-sm mt-2 flex items-center gap-1 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        <TrendingUp className={`w-4 h-4 ${trend < 0 ? 'rotate-180' : ''}`} />
                        {Math.abs(trend)}% from last week
                    </p>
                )}
            </div>
            <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
        </div>
    </Link>
);

const ActivityItem = ({ action, adminName, createdAt }) => {
    const getActionIcon = () => {
        if (action.includes('approved')) return <CheckCircle className="w-4 h-4 text-green-500" />;
        if (action.includes('rejected') || action.includes('deactivated')) return <XCircle className="w-4 h-4 text-red-500" />;
        return <Activity className="w-4 h-4 text-blue-500" />;
    };

    const formatAction = (action) => {
        return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    return (
        <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
            {getActionIcon()}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 truncate">{formatAction(action)}</p>
                <p className="text-xs text-gray-500">by {adminName}</p>
            </div>
            <p className="text-xs text-gray-400">
                {new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
        </div>
    );
};

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/admin/stats', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setStats(data.data);
            } else {
                setError(data.message || 'Failed to load stats');
            }
        } catch (err) {
            setError('Failed to connect to server');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2 text-red-700">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
                <button onClick={fetchStats} className="ml-auto text-sm underline">Retry</button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
                <h1 className="text-2xl font-bold">Welcome to Admin Dashboard</h1>
                <p className="text-blue-100 mt-1">Here's what's happening with MediCheck today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Users"
                    value={stats?.totalUsers || 0}
                    icon={Users}
                    color="bg-blue-500"
                    link="/admin/users"
                />
                <StatsCard
                    title="Total Doctors"
                    value={stats?.totalDoctors || 0}
                    icon={UserCog}
                    color="bg-green-500"
                    link="/admin/doctors"
                />
                <StatsCard
                    title="Today's Appointments"
                    value={stats?.todayAppointments || 0}
                    icon={Calendar}
                    color="bg-purple-500"
                    link="/admin/appointments"
                />
                <StatsCard
                    title="New Users This Week"
                    value={stats?.newUsersThisWeek || 0}
                    icon={TrendingUp}
                    color="bg-orange-500"
                />
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Pending Doctors */}
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900">Pending Approvals</h3>
                        <Link to="/admin/doctors?status=pending" className="text-blue-600 text-sm hover:underline flex items-center gap-1">
                            View all <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-yellow-100 rounded-xl flex items-center justify-center">
                            <Clock className="w-8 h-8 text-yellow-600" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold text-gray-900">{stats?.pendingDoctors || 0}</p>
                            <p className="text-sm text-gray-500">Doctors awaiting approval</p>
                        </div>
                    </div>
                </div>

                {/* Appointment Status */}
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4">Appointment Status</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                <span className="text-sm text-gray-600">Scheduled</span>
                            </div>
                            <span className="font-medium">{stats?.appointmentsByStatus?.scheduled || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-sm text-gray-600">Completed</span>
                            </div>
                            <span className="font-medium">{stats?.appointmentsByStatus?.completed || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                <span className="text-sm text-gray-600">Cancelled</span>
                            </div>
                            <span className="font-medium">{stats?.appointmentsByStatus?.cancelled || 0}</span>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                        {stats?.recentActivity?.length > 0 ? (
                            stats.recentActivity.slice(0, 5).map((activity, index) => (
                                <ActivityItem key={index} {...activity} />
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link
                        to="/admin/users"
                        className="p-4 bg-gray-50 rounded-lg hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-colors text-center"
                    >
                        <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                        <span className="text-sm font-medium text-gray-700">Manage Users</span>
                    </Link>
                    <Link
                        to="/admin/doctors"
                        className="p-4 bg-gray-50 rounded-lg hover:bg-green-50 hover:border-green-200 border border-transparent transition-colors text-center"
                    >
                        <UserCog className="w-6 h-6 text-green-600 mx-auto mb-2" />
                        <span className="text-sm font-medium text-gray-700">Manage Doctors</span>
                    </Link>
                    <Link
                        to="/admin/appointments"
                        className="p-4 bg-gray-50 rounded-lg hover:bg-purple-50 hover:border-purple-200 border border-transparent transition-colors text-center"
                    >
                        <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                        <span className="text-sm font-medium text-gray-700">View Appointments</span>
                    </Link>
                    <Link
                        to="/admin/reports"
                        className="p-4 bg-gray-50 rounded-lg hover:bg-orange-50 hover:border-orange-200 border border-transparent transition-colors text-center"
                    >
                        <TrendingUp className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                        <span className="text-sm font-medium text-gray-700">View Reports</span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
