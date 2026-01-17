import Otp from '../models/Otp.js';
import User from '../models/User.js';
import { sendOTPEmail, sendWelcomeEmail } from '../services/emailService.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

// Rate limiting storage (in production, use Redis)
const resendCooldowns = new Map();

// Check resend cooldown (60 seconds)
const canResend = (email) => {
    const lastSent = resendCooldowns.get(email);
    if (!lastSent) return true;

    const elapsed = Date.now() - lastSent;
    return elapsed >= 60000; // 60 seconds
};

const getRemainingCooldown = (email) => {
    const lastSent = resendCooldowns.get(email);
    if (!lastSent) return 0;

    const remaining = 60000 - (Date.now() - lastSent);
    return Math.max(0, Math.ceil(remaining / 1000));
};

// POST /api/auth/send-otp
export const sendOTP = async (req, res) => {
    try {
        const { email, type = 'registration', userData } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Check cooldown
        if (!canResend(email)) {
            return res.status(429).json({
                success: false,
                message: `Please wait ${getRemainingCooldown(email)} seconds before requesting another OTP`
            });
        }

        // For registration, check if email already exists
        if (type === 'registration') {
            const existingUser = await User.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'Email is already registered. Please login instead.'
                });
            }
        }

        // For login, check if user exists
        if (type === 'login') {
            const user = await User.findOne({ email: email.toLowerCase() });
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'No account found with this email. Please register first.'
                });
            }
            if (!user.isActive) {
                return res.status(403).json({
                    success: false,
                    message: 'Your account is deactivated. Please contact support.'
                });
            }
        }

        // Invalidate previous pending OTPs for this email/type
        await Otp.updateMany(
            { email: email.toLowerCase(), type, status: 'pending' },
            { status: 'expired' }
        );

        // Generate new OTP
        const otpCode = Otp.generateOTP();

        // Create OTP record
        const otpDoc = new Otp({
            email: email.toLowerCase(),
            otp: otpCode, // Will be hashed by pre-save hook
            type,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
            tempUserData: type === 'registration' ? userData : undefined
        });

        await otpDoc.save();

        // Send email
        const emailResult = await sendOTPEmail(email, otpCode);

        if (!emailResult.success) {
            return res.status(500).json({
                success: false,
                message: 'Failed to send OTP email. Please try again.'
            });
        }

        // Set cooldown
        resendCooldowns.set(email, Date.now());

        res.json({
            success: true,
            message: 'OTP sent successfully to your email',
            data: {
                email: email.toLowerCase(),
                type,
                expiresIn: 300 // 5 minutes in seconds
            }
        });
    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send OTP'
        });
    }
};

// POST /api/auth/verify-otp
export const verifyOTP = async (req, res) => {
    try {
        const { email, otp, type = 'registration' } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Email and OTP are required'
            });
        }

        // Find pending OTP
        const otpDoc = await Otp.findOne({
            email: email.toLowerCase(),
            type,
            status: 'pending'
        }).sort({ createdAt: -1 });

        if (!otpDoc) {
            return res.status(404).json({
                success: false,
                message: 'No pending OTP found. Please request a new one.'
            });
        }

        // Check if expired
        if (otpDoc.isExpired()) {
            otpDoc.status = 'expired';
            await otpDoc.save();
            return res.status(410).json({
                success: false,
                message: 'OTP has expired. Please request a new one.'
            });
        }

        // Check max attempts
        if (otpDoc.maxAttemptsReached()) {
            otpDoc.status = 'expired';
            await otpDoc.save();
            return res.status(429).json({
                success: false,
                message: 'Maximum attempts reached. Please request a new OTP.'
            });
        }

        // Verify OTP
        const isValid = await otpDoc.compareOTP(otp);

        if (!isValid) {
            otpDoc.attempts += 1;
            await otpDoc.save();

            const remainingAttempts = 3 - otpDoc.attempts;
            return res.status(401).json({
                success: false,
                message: `Invalid OTP. ${remainingAttempts} attempt(s) remaining.`
            });
        }

        // OTP is valid - mark as verified
        otpDoc.status = 'verified';
        await otpDoc.save();

        // Handle based on type
        if (type === 'registration') {
            // Create user account
            const { name, password, role } = otpDoc.tempUserData || {};

            if (!name || !password || !role) {
                return res.status(400).json({
                    success: false,
                    message: 'Registration data missing. Please register again.'
                });
            }

            const user = new User({
                name,
                email: email.toLowerCase(),
                password,
                role,
                isActive: true,
                approvalStatus: role === 'doctor' ? 'pending' : 'approved'
            });

            await user.save();

            // Send welcome email
            sendWelcomeEmail(email, name);

            // Generate token
            const token = generateToken(user._id);

            res.json({
                success: true,
                message: 'Registration successful!',
                token,
                user: user.toPublicJSON()
            });
        } else if (type === 'login') {
            // Login user
            const user = await User.findOne({ email: email.toLowerCase() });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Update last login
            user.lastLoginAt = new Date();
            await user.save();

            // Generate token
            const token = generateToken(user._id);

            res.json({
                success: true,
                message: 'Login successful!',
                token,
                user: user.toPublicJSON()
            });
        } else {
            res.json({
                success: true,
                message: 'OTP verified successfully'
            });
        }
    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify OTP'
        });
    }
};

// POST /api/auth/resend-otp
export const resendOTP = async (req, res) => {
    try {
        const { email, type = 'registration' } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Check cooldown
        if (!canResend(email)) {
            return res.status(429).json({
                success: false,
                message: `Please wait ${getRemainingCooldown(email)} seconds before requesting another OTP`,
                remainingSeconds: getRemainingCooldown(email)
            });
        }

        // Find the latest OTP record to get userData
        const existingOtp = await Otp.findOne({
            email: email.toLowerCase(),
            type
        }).sort({ createdAt: -1 });

        // Invalidate previous OTPs
        await Otp.updateMany(
            { email: email.toLowerCase(), type, status: 'pending' },
            { status: 'expired' }
        );

        // Generate new OTP
        const otpCode = Otp.generateOTP();

        // Create new OTP record
        const otpDoc = new Otp({
            email: email.toLowerCase(),
            otp: otpCode,
            type,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            tempUserData: existingOtp?.tempUserData
        });

        await otpDoc.save();

        // Send email
        const emailResult = await sendOTPEmail(email, otpCode);

        if (!emailResult.success) {
            return res.status(500).json({
                success: false,
                message: 'Failed to send OTP email'
            });
        }

        // Set cooldown
        resendCooldowns.set(email, Date.now());

        res.json({
            success: true,
            message: 'New OTP sent successfully',
            data: {
                email: email.toLowerCase(),
                expiresIn: 300
            }
        });
    } catch (error) {
        console.error('Resend OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to resend OTP'
        });
    }
};
