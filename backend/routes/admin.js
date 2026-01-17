import express from 'express';
import {
    adminLogin,
    getDashboardStats,
    getAllUsers,
    toggleUserStatus,
    getAllDoctors,
    approveDoctor,
    rejectDoctor,
    getAllAppointments,
    cancelAppointment,
    rescheduleAppointment,
    getBlockedEntities,
    blockEntity,
    unblockEntity,
    getAuditLogs,
    getSettings,
    updateSettings,
    getAppointmentReports,
    getUserReports,
    getDoctorReports
} from '../controllers/adminController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public admin routes
router.post('/login', adminLogin);

// Protected admin routes - require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// Dashboard
router.get('/stats', getDashboardStats);

// User Management
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);

// Doctor Management  
router.get('/doctors', getAllDoctors);
router.patch('/doctors/:id/approve', approveDoctor);
router.patch('/doctors/:id/reject', rejectDoctor);

// Appointment Management
router.get('/appointments', getAllAppointments);
router.patch('/appointments/:id/cancel', cancelAppointment);
router.patch('/appointments/:id/reschedule', rescheduleAppointment);

// Security - Blocked Entities
router.get('/blocked', getBlockedEntities);
router.post('/blocked', blockEntity);
router.delete('/blocked/:id', unblockEntity);

// Settings
router.get('/settings', getSettings);
router.patch('/settings', updateSettings);

// Reports
router.get('/reports/appointments', getAppointmentReports);
router.get('/reports/users', getUserReports);
router.get('/reports/doctors', getDoctorReports);

// Audit Logs
router.get('/audit-logs', getAuditLogs);

export default router;
