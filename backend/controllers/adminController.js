import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import AuditLog from '../models/AuditLog.js';
import BlockedEntity from '../models/BlockedEntity.js';
import SystemSettings from '../models/SystemSettings.js';
import jwt from 'jsonwebtoken';

// Helper to generate JWT
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

// Helper to log admin actions
const logAction = async (adminId, adminName, action, targetType, targetId, details, ip) => {
    try {
        await AuditLog.create({ adminId, adminName, action, targetType, targetId, details, ipAddress: ip });
    } catch (error) {
        console.error('Audit log error:', error);
    }
};

// POST /api/admin/login
export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({ email, role: 'admin' });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Admin account is deactivated'
            });
        }

        // Update last login
        user.lastLoginAt = new Date();
        await user.save();

        const token = generateToken(user._id);

        // Log admin login
        await logAction(user._id, user.name, 'admin_login', 'user', user._id, { email }, req.ip);

        res.json({
            success: true,
            message: 'Admin login successful',
            token,
            user: user.toPublicJSON()
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};

// GET /api/admin/stats
export const getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Get counts
        const [
            totalUsers,
            totalDoctors,
            totalPatients,
            todayAppointments,
            pendingDoctors,
            totalAppointments,
            blockedCount
        ] = await Promise.all([
            User.countDocuments({ isActive: true }),
            User.countDocuments({ role: 'doctor', isActive: true }),
            User.countDocuments({ role: 'patient', isActive: true }),
            Appointment.countDocuments({
                date: { $gte: today, $lt: tomorrow },
                status: 'scheduled'
            }),
            User.countDocuments({ role: 'doctor', approvalStatus: 'pending' }),
            Appointment.countDocuments(),
            BlockedEntity.countDocuments({ isActive: true })
        ]);

        // Get recent activity
        const recentActivity = await AuditLog.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select('adminName action targetType createdAt');

        // Get appointment stats by status
        const appointmentsByStatus = await Appointment.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // Get new users this week
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const newUsersThisWeek = await User.countDocuments({
            createdAt: { $gte: weekAgo }
        });

        res.json({
            success: true,
            data: {
                totalUsers,
                totalDoctors,
                totalPatients,
                todayAppointments,
                pendingDoctors,
                totalAppointments,
                newUsersThisWeek,
                blockedCount,
                appointmentsByStatus: appointmentsByStatus.reduce((acc, curr) => {
                    acc[curr._id] = curr.count;
                    return acc;
                }, {}),
                recentActivity
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard stats'
        });
    }
};

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            role,
            search,
            status
        } = req.query;

        const query = {};

        if (role) query.role = role;
        if (status === 'active') query.isActive = true;
        if (status === 'inactive') query.isActive = false;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [users, total] = await Promise.all([
            User.find(query)
                .select('-password')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            User.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
};

// PATCH /api/admin/users/:id/status
export const toggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            id,
            { isActive },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            isActive ? 'user_activated' : 'user_deactivated',
            'user',
            user._id,
            { userName: user.name, userEmail: user.email },
            req.ip
        );

        res.json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: user
        });
    } catch (error) {
        console.error('Toggle user status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update user status'
        });
    }
};

// GET /api/admin/doctors
export const getAllDoctors = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            category,
            search,
            approvalStatus
        } = req.query;

        const query = { role: 'doctor' };

        if (category) query.category = category;
        if (approvalStatus) query.approvalStatus = approvalStatus;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [doctors, total] = await Promise.all([
            User.find(query)
                .select('-password')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            User.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: doctors,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get all doctors error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch doctors'
        });
    }
};

// PATCH /api/admin/doctors/:id/approve
export const approveDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await User.findOneAndUpdate(
            { _id: id, role: 'doctor' },
            { approvalStatus: 'approved', isActive: true },
            { new: true }
        ).select('-password');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'doctor_approved',
            'doctor',
            doctor._id,
            { doctorName: doctor.name, doctorEmail: doctor.email },
            req.ip
        );

        res.json({
            success: true,
            message: 'Doctor approved successfully',
            data: doctor
        });
    } catch (error) {
        console.error('Approve doctor error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to approve doctor'
        });
    }
};

// PATCH /api/admin/doctors/:id/reject
export const rejectDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const doctor = await User.findOneAndUpdate(
            { _id: id, role: 'doctor' },
            { approvalStatus: 'rejected', isActive: false },
            { new: true }
        ).select('-password');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'doctor_rejected',
            'doctor',
            doctor._id,
            { doctorName: doctor.name, reason },
            req.ip
        );

        res.json({
            success: true,
            message: 'Doctor rejected',
            data: doctor
        });
    } catch (error) {
        console.error('Reject doctor error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to reject doctor'
        });
    }
};

// GET /api/admin/appointments
export const getAllAppointments = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            date,
            doctorId,
            patientId
        } = req.query;

        const query = {};

        if (status) query.status = status;
        if (doctorId) query.doctorId = doctorId;
        if (patientId) query.patientId = patientId;
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            query.date = { $gte: startOfDay, $lte: endOfDay };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [appointments, total] = await Promise.all([
            Appointment.find(query)
                .sort({ date: -1, timeSlot: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Appointment.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: appointments,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get all appointments error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
};

// PATCH /api/admin/appointments/:id/cancel
export const cancelAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const appointment = await Appointment.findByIdAndUpdate(
            id,
            { status: 'cancelled' },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'appointment_cancelled',
            'appointment',
            appointment._id,
            { patientName: appointment.patientName, doctorName: appointment.doctorName, reason },
            req.ip
        );

        res.json({
            success: true,
            message: 'Appointment cancelled successfully',
            data: appointment
        });
    } catch (error) {
        console.error('Cancel appointment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel appointment'
        });
    }
};

// PATCH /api/admin/appointments/:id/reschedule
export const rescheduleAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, timeSlot } = req.body;

        if (!date || !timeSlot) {
            return res.status(400).json({
                success: false,
                message: 'Date and time slot are required'
            });
        }

        const appointment = await Appointment.findById(id);
        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        // Check for conflicts
        const conflict = await Appointment.findOne({
            doctorId: appointment.doctorId,
            date: new Date(date),
            timeSlot,
            status: { $ne: 'cancelled' },
            _id: { $ne: id }
        });

        if (conflict) {
            return res.status(409).json({
                success: false,
                message: 'Time slot is already booked'
            });
        }

        const oldDate = appointment.date;
        const oldTimeSlot = appointment.timeSlot;

        appointment.date = new Date(date);
        appointment.timeSlot = timeSlot;
        await appointment.save();

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'appointment_rescheduled',
            'appointment',
            appointment._id,
            {
                oldDate,
                oldTimeSlot,
                newDate: date,
                newTimeSlot: timeSlot,
                patientName: appointment.patientName
            },
            req.ip
        );

        res.json({
            success: true,
            message: 'Appointment rescheduled successfully',
            data: appointment
        });
    } catch (error) {
        console.error('Reschedule appointment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to reschedule appointment'
        });
    }
};

// GET /api/admin/blocked
export const getBlockedEntities = async (req, res) => {
    try {
        const { page = 1, limit = 10, type } = req.query;
        const query = { isActive: true };
        if (type) query.type = type;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [blocked, total] = await Promise.all([
            BlockedEntity.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            BlockedEntity.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: blocked,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get blocked entities error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch blocked entities'
        });
    }
};

// POST /api/admin/blocked
export const blockEntity = async (req, res) => {
    try {
        const { type, value, reason, expiresAt } = req.body;

        if (!type || !value) {
            return res.status(400).json({
                success: false,
                message: 'Type and value are required'
            });
        }

        // Check if already blocked
        const existing = await BlockedEntity.findOne({ type, value, isActive: true });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: `This ${type} is already blocked`
            });
        }

        const blocked = new BlockedEntity({
            type,
            value,
            reason: reason || '',
            blockedBy: req.user._id,
            blockedByName: req.user.name,
            expiresAt: expiresAt ? new Date(expiresAt) : null
        });

        await blocked.save();

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'entity_blocked',
            'security',
            blocked._id,
            { type, value, reason },
            req.ip
        );

        res.status(201).json({
            success: true,
            message: `${type} blocked successfully`,
            data: blocked
        });
    } catch (error) {
        console.error('Block entity error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to block entity'
        });
    }
};

// DELETE /api/admin/blocked/:id
export const unblockEntity = async (req, res) => {
    try {
        const { id } = req.params;

        const blocked = await BlockedEntity.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!blocked) {
            return res.status(404).json({
                success: false,
                message: 'Blocked entity not found'
            });
        }

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'entity_unblocked',
            'security',
            blocked._id,
            { type: blocked.type, value: blocked.value },
            req.ip
        );

        res.json({
            success: true,
            message: 'Entity unblocked successfully',
            data: blocked
        });
    } catch (error) {
        console.error('Unblock entity error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to unblock entity'
        });
    }
};

// GET /api/admin/audit-logs
export const getAuditLogs = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [logs, total] = await Promise.all([
            AuditLog.find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            AuditLog.countDocuments()
        ]);

        res.json({
            success: true,
            data: logs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get audit logs error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit logs'
        });
    }
};

// GET /api/admin/settings
export const getSettings = async (req, res) => {
    try {
        let settings = await SystemSettings.find().sort({ category: 1, key: 1 });

        // If no settings exist, create defaults
        if (settings.length === 0) {
            const defaults = SystemSettings.getDefaults();
            await SystemSettings.insertMany(defaults);
            settings = await SystemSettings.find().sort({ category: 1, key: 1 });
        }

        // Group by category
        const grouped = settings.reduce((acc, setting) => {
            if (!acc[setting.category]) {
                acc[setting.category] = [];
            }
            acc[setting.category].push(setting);
            return acc;
        }, {});

        res.json({
            success: true,
            data: grouped
        });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings'
        });
    }
};

// PATCH /api/admin/settings
export const updateSettings = async (req, res) => {
    try {
        const { settings } = req.body; // Array of { key, value }

        if (!Array.isArray(settings)) {
            return res.status(400).json({
                success: false,
                message: 'Settings must be an array'
            });
        }

        const updates = [];
        for (const { key, value } of settings) {
            const updated = await SystemSettings.findOneAndUpdate(
                { key },
                { value, updatedBy: req.user._id },
                { new: true }
            );
            if (updated) updates.push(updated);
        }

        // Log action
        await logAction(
            req.user._id,
            req.user.name,
            'settings_updated',
            'settings',
            null,
            { updatedKeys: settings.map(s => s.key) },
            req.ip
        );

        res.json({
            success: true,
            message: 'Settings updated successfully',
            data: updates
        });
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update settings'
        });
    }
};

// GET /api/admin/reports/appointments
export const getAppointmentReports = async (req, res) => {
    try {
        const { period = 'week' } = req.query;

        let startDate = new Date();
        if (period === 'week') {
            startDate.setDate(startDate.getDate() - 7);
        } else if (period === 'month') {
            startDate.setMonth(startDate.getMonth() - 1);
        } else if (period === 'year') {
            startDate.setFullYear(startDate.getFullYear() - 1);
        }

        // Daily appointment counts
        const dailyData = await Appointment.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                    total: { $sum: 1 },
                    scheduled: { $sum: { $cond: [{ $eq: ["$status", "scheduled"] }, 1, 0] } },
                    completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
                    cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // By category
        const byCategory = await Appointment.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            { $group: { _id: "$category", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Summary stats
        const summary = await Appointment.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    scheduled: { $sum: { $cond: [{ $eq: ["$status", "scheduled"] }, 1, 0] } },
                    completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
                    cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                period,
                dailyData,
                byCategory,
                summary: summary[0] || { total: 0, scheduled: 0, completed: 0, cancelled: 0 }
            }
        });
    } catch (error) {
        console.error('Get appointment reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate report'
        });
    }
};

// GET /api/admin/reports/users
export const getUserReports = async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        let startDate = new Date();
        if (period === 'week') {
            startDate.setDate(startDate.getDate() - 7);
        } else if (period === 'month') {
            startDate.setMonth(startDate.getMonth() - 1);
        } else if (period === 'year') {
            startDate.setFullYear(startDate.getFullYear() - 1);
        }

        // Daily registrations
        const dailyRegistrations = await User.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // By role
        const byRole = await User.aggregate([
            { $group: { _id: "$role", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Growth summary
        const totalUsers = await User.countDocuments();
        const newUsers = await User.countDocuments({ createdAt: { $gte: startDate } });
        const activeUsers = await User.countDocuments({ isActive: true });

        res.json({
            success: true,
            data: {
                period,
                dailyRegistrations,
                byRole,
                summary: {
                    totalUsers,
                    newUsers,
                    activeUsers,
                    growthRate: totalUsers > 0 ? ((newUsers / totalUsers) * 100).toFixed(1) : 0
                }
            }
        });
    } catch (error) {
        console.error('Get user reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate report'
        });
    }
};

// GET /api/admin/reports/doctors
export const getDoctorReports = async (req, res) => {
    try {
        // Top doctors by appointments
        const topDoctors = await Appointment.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            {
                $group: {
                    _id: "$doctorId",
                    doctorName: { $first: "$doctorName" },
                    totalAppointments: { $sum: 1 },
                    completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } }
                }
            },
            { $sort: { totalAppointments: -1 } },
            { $limit: 10 }
        ]);

        // Appointments by category
        const byCategory = await Appointment.aggregate([
            { $group: { _id: "$category", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Doctor approval stats
        const approvalStats = await User.aggregate([
            { $match: { role: 'doctor' } },
            { $group: { _id: "$approvalStatus", count: { $sum: 1 } } }
        ]);

        res.json({
            success: true,
            data: {
                topDoctors,
                byCategory,
                approvalStats: approvalStats.reduce((acc, curr) => {
                    acc[curr._id || 'pending'] = curr.count;
                    return acc;
                }, {})
            }
        });
    } catch (error) {
        console.error('Get doctor reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate report'
        });
    }
};
