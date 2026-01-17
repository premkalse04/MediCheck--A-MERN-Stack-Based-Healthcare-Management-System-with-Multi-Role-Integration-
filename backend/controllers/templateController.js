import TestTemplate from '../models/TestTemplate.js';

// GET /api/templates/:testType
export const getTemplateByTestType = async (req, res) => {
  try {
    const { testType } = req.params;
    const template = await TestTemplate.findOne({ testType });
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found for this test type'
      });
    }
    res.status(200).json({
      success: true,
      data: template
    });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch template'
    });
  }
}; 