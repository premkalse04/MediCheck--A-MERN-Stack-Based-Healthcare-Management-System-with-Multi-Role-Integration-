import express from 'express';
import { getAllDoctors, getDoctorsByCategory, getDoctorById } from '../controllers/doctorController.js';

const router = express.Router();

// Public routes - no auth required for viewing doctors
router.get('/', getAllDoctors);
router.get('/category/:category', getDoctorsByCategory);
router.get('/:id', getDoctorById);

export default router;
