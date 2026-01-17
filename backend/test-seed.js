import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TestTemplate from './models/TestTemplate.js';
import Appointment from './models/Appointment.js';
import Patient from './models/Patient.js';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Delete all patients before seeding
  await Patient.deleteMany({});

  // Insert a patient with all new fields
  await Patient.create({
    name: 'John Patient',
    age: 35,
    gender: 'male',
    email: 'patient@medical.com',
    contact: '+1-555-0123',
    password: 'password123',
    role: 'patient',
    healthHistory: [
      {
        id: 1,
        date: '2024-01-15',
        type: 'Blood Test',
        result: 'Normal',
        doctor: 'Dr. Smith',
        notes: 'All parameters within normal range'
      },
      {
        id: 2,
        date: '2024-01-10',
        type: 'X-Ray',
        result: 'Clear',
        doctor: 'Dr. Johnson',
        notes: 'No abnormalities detected'
      }
    ],
    prescriptions: [
      {
        id: 1,
        medicine: 'Paracetamol',
        dosage: '500mg',
        frequency: 'Every 6 hours',
        duration: '5 days',
        startDate: '2024-01-20',
        endDate: '2024-01-25',
        reminder: true,
        doctor: 'Dr. Smith'
      },
      {
        id: 2,
        medicine: 'Vitamin D',
        dosage: '1000 IU',
        frequency: 'Once daily',
        duration: '30 days',
        startDate: '2024-01-15',
        endDate: '2024-02-15',
        reminder: true,
        doctor: 'Dr. Smith'
      },
      {
        id: 3,
        medicine: 'Aspirin',
        dosage: '100mg',
        frequency: 'Once daily',
        duration: '10 days',
        startDate: '2024-02-01',
        endDate: '2024-02-10',
        reminder: true,
        doctors: [1, 2]
      }
    ],
    appointments: [
      {
        id: 1,
        date: '2024-02-15',
        time: '10:00 AM',
        doctor: 'Dr. Smith',
        type: 'Follow-up',
        status: 'Scheduled'
      },
      {
        id: 2,
        date: '2024-01-25',
        time: '2:00 PM',
        doctor: 'Dr. Johnson',
        type: 'Checkup',
        status: 'Completed'
      }
    ],
    nextCheckup: '2024-02-15',
    isActive: true
  });

  // Insert more templates
  await TestTemplate.insertMany([
    { testType: 'xray', fields: ['Result', 'Remarks'] },
    { testType: 'urine_test', fields: ['Color', 'pH', 'Protein', 'Remarks'] },
    { testType: 'thyroid_panel', fields: ['TSH', 'T3', 'T4', 'Remarks'] }
  ]);

  // Insert more appointments (replace with real ObjectIds)
  await Appointment.insertMany([
    {
      patientId: '687399b8a8b2e67dca087efc', // John Patient
      labId: '68773a4bc65e6ae4a6c15620', // Lab User
      testType: 'xray',
      status: 'pending',
      appointmentDate: new Date()
    },
    {
      patientId: '687399b8a8b2e67dca087efc',
      labId: '68773a4bc65e6ae4a6c15620',
      testType: 'urine_test',
      status: 'pending',
      appointmentDate: new Date()
    },
    {
      patientId: '687399b8a8b2e67dca087efc',
      labId: '68773a4bc65e6ae4a6c15620',
      testType: 'thyroid_panel',
      status: 'pending',
      appointmentDate: new Date()
    }
  ]);

  console.log('Seeded templates and appointments!');
  await mongoose.disconnect();
};

run(); 