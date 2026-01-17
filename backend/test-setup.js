import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Patient from './models/Patient.js';

// Load environment variables
dotenv.config();

const testSetup = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin user exists
    const adminExists = await Patient.findOne({ email: 'admin@medical.com' });
    
    if (!adminExists) {
      // Create test admin user
      const adminUser = new Patient({
        name: 'Admin User',
        age: 30,
        gender: 'male',
        email: 'admin@medical.com',
        contact: '1234567890',
        password: 'admin123',
        role: 'admin'
      });

      await adminUser.save();
      console.log('✅ Created test admin user');
      console.log('   Email: admin@medical.com');
      console.log('   Password: admin123');
    } else {
      console.log('✅ Admin user already exists');
    }

    // Create test doctor
    const doctorExists = await Patient.findOne({ email: 'doctor@medical.com' });
    
    if (!doctorExists) {
      const doctorUser = new Patient({
        name: 'Dr. Smith',
        age: 35,
        gender: 'female',
        email: 'doctor@medical.com',
        contact: '9876543210',
        password: 'doctor123',
        role: 'doctor'
      });

      await doctorUser.save();
      console.log('✅ Created test doctor user');
      console.log('   Email: doctor@medical.com');
      console.log('   Password: doctor123');
    } else {
      console.log('✅ Doctor user already exists');
    }

    // Create test patient
    const patientExists = await Patient.findOne({ email: 'patient@medical.com' });
    
    if (!patientExists) {
      const patientUser = new Patient({
        name: 'John Patient',
        age: 25,
        gender: 'male',
        email: 'patient@medical.com',
        contact: '5555555555',
        password: 'patient123',
        role: 'patient'
      });

      await patientUser.save();
      console.log('✅ Created test patient user');
      console.log('   Email: patient@medical.com');
      console.log('   Password: patient123');
    } else {
      console.log('✅ Patient user already exists');
    }

    // Create test store
    const storeExists = await Patient.findOne({ email: 'store@medical.com' });
    if (!storeExists) {
      const storeUser = new Patient({
        name: 'Store User',
        age: 40,
        gender: 'other',
        email: 'store@medical.com',
        contact: '4444444444',
        password: 'store123',
        role: 'store'
      });
      await storeUser.save();
      console.log('✅ Created test store user');
      console.log('   Email: store@medical.com');
      console.log('   Password: store123');
    } else {
      console.log('✅ Store user already exists');
    }

    // Create test lab
    const labExists = await Patient.findOne({ email: 'lab@medical.com' });
    if (!labExists) {
      const labUser = new Patient({
        name: 'Lab User',
        age: 45,
        gender: 'female',
        email: 'lab@medical.com',
        contact: '3333333333',
        password: 'lab123',
        role: 'lab'
      });
      await labUser.save();
      console.log('✅ Created test lab user');
      console.log('   Email: lab@medical.com');
      console.log('   Password: lab123');
    } else {
      console.log('✅ Lab user already exists');
    }

    console.log('\n🎉 Test setup completed successfully!');
    console.log('\n📋 Test Users:');
    console.log('   Admin: admin@medical.com / admin123');
    console.log('   Doctor: doctor@medical.com / doctor123');
    console.log('   Patient: patient@medical.com / patient123');
    console.log('   Store: store@medical.com / store123');
    console.log('   Lab: lab@medical.com / lab123');
    console.log('\n🚀 You can now test the API endpoints!');

  } catch (error) {
    console.error('❌ Test setup failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
};

testSetup(); 