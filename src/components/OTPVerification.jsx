import React, { useState, useEffect, useRef } from 'react';
import { Loader2, ArrowLeft, Mail, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

const OTPVerification = ({
    email,
    type = 'registration',
    onVerified,
    onBack,
    onResend
}) => {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [resendCooldown, setResendCooldown] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const inputRefs = useRef([]);

    // Cooldown timer
    useEffect(() => {
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [resendCooldown]);

    // Focus first input on mount
    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    const handleChange = (index, value) => {
        // Only allow numbers
        if (value && !/^\d$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setError('');

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all filled
        if (value && index === 5 && newOtp.every(digit => digit)) {
            handleVerify(newOtp.join(''));
        }
    };

    const handleKeyDown = (index, e) => {
        // Handle backspace
        if (e.key === 'Backspace') {
            if (!otp[index] && index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
        }
        // Handle arrow keys
        if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
        if (e.key === 'ArrowRight' && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        pastedData.split('').forEach((char, i) => {
            if (i < 6) newOtp[i] = char;
        });
        setOtp(newOtp);

        // Focus last filled input
        const lastIndex = Math.min(pastedData.length - 1, 5);
        inputRefs.current[lastIndex]?.focus();

        // Auto-submit if complete
        if (pastedData.length === 6) {
            handleVerify(pastedData);
        }
    };

    const handleVerify = async (otpCode) => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp: otpCode, type })
            });

            const data = await res.json();

            if (data.success) {
                setSuccess('Verified successfully!');
                setTimeout(() => onVerified(data), 1000);
            } else {
                setError(data.message);
                setOtp(['', '', '', '', '', '']);
                inputRefs.current[0]?.focus();
            }
        } catch (err) {
            setError('Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        setCanResend(false);
        setResendCooldown(60);
        setError('');

        try {
            const res = await fetch('/api/auth/resend-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, type })
            });

            const data = await res.json();

            if (data.success) {
                setSuccess('New OTP sent!');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(data.message);
                if (data.remainingSeconds) {
                    setResendCooldown(data.remainingSeconds);
                }
            }
        } catch (err) {
            setError('Failed to resend OTP');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
                {/* Header */}
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                </button>

                {/* Icon */}
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Mail className="w-8 h-8 text-white" />
                </div>

                {/* Title */}
                <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                    Verify Your Email
                </h2>
                <p className="text-gray-500 text-center mb-8">
                    We've sent a 6-digit code to<br />
                    <span className="font-medium text-gray-700">{email}</span>
                </p>

                {/* OTP Inputs */}
                <div className="flex justify-center gap-3 mb-6">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => (inputRefs.current[index] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onPaste={handlePaste}
                            disabled={loading}
                            className={`w-12 h-14 text-center text-xl font-bold border-2 rounded-lg transition-all
                ${error ? 'border-red-300 bg-red-50' : 'border-gray-200'}
                ${digit ? 'border-blue-500 bg-blue-50' : ''}
                focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none
                disabled:opacity-50`}
                        />
                    ))}
                </div>

                {/* Error/Success Messages */}
                {error && (
                    <div className="flex items-center gap-2 text-red-600 text-sm mb-4 justify-center">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                    </div>
                )}
                {success && (
                    <div className="flex items-center gap-2 text-green-600 text-sm mb-4 justify-center">
                        <CheckCircle className="w-4 h-4" />
                        <span>{success}</span>
                    </div>
                )}

                {/* Verify Button */}
                <button
                    onClick={() => handleVerify(otp.join(''))}
                    disabled={loading || otp.some(d => !d)}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Verifying...
                        </>
                    ) : (
                        'Verify OTP'
                    )}
                </button>

                {/* Resend */}
                <div className="mt-6 text-center">
                    <p className="text-gray-500 text-sm mb-2">Didn't receive the code?</p>
                    <button
                        onClick={handleResend}
                        disabled={!canResend}
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                        <RefreshCw className={`w-4 h-4 ${!canResend ? '' : 'animate-pulse'}`} />
                        {canResend ? 'Resend OTP' : `Resend in ${resendCooldown}s`}
                    </button>
                </div>

                {/* Timer info */}
                <p className="text-gray-400 text-xs text-center mt-6">
                    Code expires in 5 minutes
                </p>
            </div>
        </div>
    );
};

export default OTPVerification;
