import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const testMongoConnection = async () => {
  try {
    console.log('🔍 Testing MongoDB connection...');
    console.log(`📡 Connecting to: ${process.env.MONGO_URI || 'mongodb://localhost:27017/medical_system'}`);
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/medical_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB connection successful!');
    console.log(`📍 Connected to: ${mongoose.connection.host}:${mongoose.connection.port}`);
    console.log(`🗄️ Database: ${mongoose.connection.name}`);
    
    // Test database operations
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📊 Collections found: ${collections.length}`);
    
    if (collections.length > 0) {
      console.log('📋 Collections:');
      collections.forEach(collection => {
        console.log(`   - ${collection.name}`);
      });
    }
    
    console.log('\n🎉 MongoDB is ready for the backend!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('1. Make sure MongoDB service is running');
    console.log('2. Check if port 27017 is available');
    console.log('3. Verify your MONGO_URI in .env file');
    console.log('4. Try: Start-Service MongoDB');
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
};

testMongoConnection(); 