import express from 'express';
import { body } from 'express-validator';
import { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  deleteUser, 
  getUsersByRole 
} from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';
import { 
  requireAdmin, 
  requireDoctor, 
  canAccessUser 
} from '../middleware/roleAuth.js';

const router = express.Router();

// Validation middleware
const validateUserUpdate = [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('age').optional().isInt({ min: 0, max: 150 }).withMessage('Age must be between 0 and 150'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Gender must be male, female, or other'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('contact').optional().trim().isLength({ min: 10 }).withMessage('Contact number must be at least 10 characters'),
  body('role').optional().isIn(['admin', 'doctor', 'patient', 'store', 'lab']).withMessage('Role must be admin, doctor, patient, store, or lab'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
];

// Apply authentication to all routes
router.use(authenticateToken);

// Routes
router.get('/', requireAdmin, getAllUsers);
router.get('/role/:role', requireDoctor, getUsersByRole);
router.get('/:userId', canAccessUser, getUserById);
router.put('/:userId', canAccessUser, validateUserUpdate, updateUser);
router.delete('/:userId', requireAdmin, deleteUser);

export default router; 