import User from '../models/User.js';

// GET /api/doctors - Get all doctors
export const getAllDoctors = async (req, res) => {
    try {
        const doctors = await User.find({ role: 'doctor', isActive: true })
            .select('-password')
            .sort({ name: 1 });

        res.json({
            success: true,
            data: doctors,
            count: doctors.length
        });
    } catch (error) {
        console.error('Get all doctors error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch doctors'
        });
    }
};

// GET /api/doctors/category/:category - Get doctors by specialty/category
export const getDoctorsByCategory = async (req, res) => {
    try {
        const { category } = req.params;

        // For now, return all doctors since we don't have specialization in User model
        // In production, you'd filter by a specialization field
        const doctors = await User.find({ role: 'doctor', isActive: true })
            .select('-password')
            .sort({ name: 1 });

        // Add mock specialization data for demo purposes
        const doctorsWithDetails = doctors.map((doc, index) => ({
            _id: doc._id,
            name: doc.name,
            email: doc.email,
            specialization: category.charAt(0).toUpperCase() + category.slice(1),
            experience: Math.floor(Math.random() * 15) + 5, // 5-20 years
            rating: (Math.random() * 1.5 + 3.5).toFixed(1), // 3.5-5.0 rating
            avatar: null, // User can add avatar later
            availableSlots: 8
        }));

        res.json({
            success: true,
            data: doctorsWithDetails,
            count: doctorsWithDetails.length,
            category
        });
    } catch (error) {
        console.error('Get doctors by category error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch doctors'
        });
    }
};

// GET /api/doctors/:id - Get single doctor by ID
export const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await User.findOne({ _id: id, role: 'doctor' })
            .select('-password');

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.json({
            success: true,
            data: {
                _id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                specialization: 'General',
                experience: 10,
                rating: 4.5
            }
        });
    } catch (error) {
        console.error('Get doctor by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch doctor'
        });
    }
};
