import Patient from '../models/Patient.js';
import fs from 'fs';
import path from 'path';
import Appointment from '../models/Appointment.js';
import TestTemplate from '../models/TestTemplate.js';

// Upload single report
export const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { patientId, reportType, description } = req.body;
    
    if (!patientId || !reportType) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID and report type are required'
      });
    }

    // Find the patient
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Create report object
    const report = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      uploadDate: new Date(),
      uploadedBy: req.user._id,
      reportType,
      description: description || ''
    };

    // Add report to patient's reports array
    patient.reports.push(report);
    await patient.save();

    res.status(201).json({
      success: true,
      message: 'Report uploaded successfully',
      data: {
        report
      }
    });
  } catch (error) {
    console.error('Upload report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload report'
    });
  }
};

// Upload multiple reports
export const uploadMultipleReports = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const { patientId, reportType, description } = req.body;
    
    if (!patientId || !reportType) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID and report type are required'
      });
    }

    // Find the patient
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const uploadedReports = [];

    // Process each uploaded file
    for (const file of req.files) {
      const report = {
        filename: file.filename,
        originalName: file.originalname,
        uploadDate: new Date(),
        uploadedBy: req.user._id,
        reportType,
        description: description || ''
      };

      patient.reports.push(report);
      uploadedReports.push(report);
    }

    await patient.save();

    res.status(201).json({
      success: true,
      message: `${uploadedReports.length} reports uploaded successfully`,
      data: {
        reports: uploadedReports
      }
    });
  } catch (error) {
    console.error('Upload multiple reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload reports'
    });
  }
};

// POST /api/upload/report (Lab uploads structured report)
export const uploadLabReport = async (req, res) => {
  try {
    const { patientId, appointmentId, testType, reportData } = req.body;
    // Validate required fields
    if (!patientId || !appointmentId || !testType || !reportData) {
      return res.status(400).json({
        success: false,
        message: 'patientId, appointmentId, testType, and reportData are required'
      });
    }
    // Find appointment
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment || appointment.patientId.toString() !== patientId || appointment.labId.toString() !== req.user._id.toString() || appointment.testType !== testType) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found or not assigned to this lab'
      });
    }
    if (appointment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Report already submitted for this appointment'
      });
    }
    // Find template
    const template = await TestTemplate.findOne({ testType });
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Test template not found'
      });
    }
    // Validate reportData fields
    const missingFields = template.fields.filter(f => !(f in reportData));
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing fields in reportData',
        missingFields
      });
    }
    // Save report to patient
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    const report = {
      filename: null,
      originalName: null,
      uploadDate: new Date(),
      uploadedBy: req.user._id,
      reportType: testType,
      description: 'Lab report',
      reportData
    };
    patient.reports.push(report);
    await patient.save();
    // Mark appointment as completed
    appointment.status = 'completed';
    await appointment.save();
    res.status(201).json({
      success: true,
      message: 'Lab report uploaded successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Upload lab report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload lab report'
    });
  }
};

// Get all reports for a patient
export const getPatientReports = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10, reportType } = req.query;

    const patient = await Patient.findById(patientId).select('reports');
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    let reports = patient.reports;

    // Filter by report type if provided
    if (reportType) {
      reports = reports.filter(report => report.reportType === reportType);
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = reports.slice(startIndex, endIndex);

    res.status(200).json({
      success: true,
      data: {
        reports: paginatedReports,
        totalPages: Math.ceil(reports.length / limit),
        currentPage: parseInt(page),
        total: reports.length
      }
    });
  } catch (error) {
    console.error('Get patient reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get patient reports'
    });
  }
};

// Download report file
export const downloadReport = async (req, res) => {
  try {
    const { patientId, reportId } = req.params;

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const report = patient.reports.id(reportId);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    const filePath = path.join(process.env.UPLOAD_PATH || './uploads', report.filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Report file not found'
      });
    }

    res.download(filePath, report.originalName);
  } catch (error) {
    console.error('Download report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download report'
    });
  }
};

// Delete report
export const deleteReport = async (req, res) => {
  try {
    const { patientId, reportId } = req.params;

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const report = patient.reports.id(reportId);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check if user can delete this report (admin or the one who uploaded it)
    if (req.user.role !== 'admin' && report.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete reports you uploaded'
      });
    }

    // Delete file from filesystem
    const filePath = path.join(process.env.UPLOAD_PATH || './uploads', report.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove report from patient's reports array
    patient.reports.pull(reportId);
    await patient.save();

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete report'
    });
  }
}; 