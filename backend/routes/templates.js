import express from 'express';
import { getTemplateByTestType } from '../controllers/templateController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All template routes require authentication
router.use(authenticateToken);

// GET /api/templates/:testType
router.get('/:testType', getTemplateByTestType);

export default router; 