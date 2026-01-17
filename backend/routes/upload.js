import express from 'express';
import { body } from 'express-validator';
import { 
  uploadReport, 
  uploadMultipleReports, 
  getPatientReports, 
  downloadReport, 
  deleteReport,
  uploadLabReport
} from '../controllers/uploadController.js';
import { authenticateToken } from '../middleware/auth.js';
import { canUploadReports, canAccessUser, requireLabOnly } from '../middleware/roleAuth.js';
import { uploadSingle, uploadMultiple, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

// Validation middleware
const validateUpload = [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('reportType').notEmpty().withMessage('Report type is required'),
  body('description').optional().trim()
];

// Apply authentication to all routes
router.use(authenticateToken);

// Routes
router.post('/single', canUploadReports, uploadSingle, handleUploadError, validateUpload, uploadReport);
router.post('/multiple', canUploadReports, uploadMultiple, handleUploadError, validateUpload, uploadMultipleReports);
router.post('/report', requireLabOnly, uploadLabReport);
router.get('/patient/:patientId', canAccessUser, getPatientReports);
router.get('/patient/:patientId/download/:reportId', canAccessUser, downloadReport);
router.delete('/patient/:patientId/:reportId', canUploadReports, deleteReport);

export default router; 