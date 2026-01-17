import mongoose from 'mongoose';

const testTemplateSchema = new mongoose.Schema({
  testType: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  fields: {
    type: [String],
    required: true
  }
}, {
  timestamps: true
});

const TestTemplate = mongoose.model('TestTemplate', testTemplateSchema);
export default TestTemplate; 