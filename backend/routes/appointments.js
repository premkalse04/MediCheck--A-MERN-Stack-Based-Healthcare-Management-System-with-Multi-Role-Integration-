import express from 'express';
import {
    createAppointment,
    getPatientAppointments,
    getDoctorAppointments,
    getAvailableSlots,
    cancelAppointment
} from '../controllers/appointmentController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public route - get available slots (no auth needed to check availability)
router.get('/slots/:doctorId/:date', getAvailableSlots);

// Protected routes
router.use(authenticateToken);

// Patient appointments
router.get('/patient', getPatientAppointments);

// Doctor appointments
router.get('/doctor', getDoctorAppointments);

// Create appointment
router.post('/', createAppointment);

// Cancel appointment
router.patch('/:id/cancel', cancelAppointment);

export default router;