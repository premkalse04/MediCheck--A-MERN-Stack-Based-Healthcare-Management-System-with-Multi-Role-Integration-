import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import OTPVerification from '../components/OTPVerification';
import api from "../api/axios";

import { Mail, Lock, Eye, EyeOff, Shield, CheckCircle2, ChevronDown, User, Stethoscope, Microscope, Store, Loader2, KeyRound } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' or 'otp'
  const [step, setStep] = useState('form'); // 'form' or 'otp'
  const [formData, setFormData] = useState({
    role: 'Patient',
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  const roles = [
    { id: 'Patient', label: 'Patient', desc: 'Access your health records', icon: User },
    { id: 'Doctor', label: 'Doctor', desc: 'Manage your patients', icon: Stethoscope },
    { id: 'Lab', label: 'Lab', desc: 'Process test orders', icon: Microscope },
    { id: 'Store', label: 'Medical Store', desc: 'Manage prescriptions', icon: Store },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleRoleSelect = (roleId) => {
    setFormData(prev => ({ ...prev, role: roleId }));
    setShowRoleDropdown(false);
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const roleLower = formData.role.toLowerCase();
      const { data } = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
        role: roleLower,
      });

      login(data.user, data.token);
      const roleRoute = data.user?.role?.toLowerCase() || roleLower;
      navigate(`/${roleRoute}`);
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.message || err.response.statusText || err.message);
      } else if (err.request) {
        setError('Cannot connect to server. Please try again.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          type: 'login'
        })
      });

      const data = await res.json();

      if (data.success) {
        setStep('otp');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerified = (data) => {
    login(data.user, data.token);
    const roleRoute = data.user?.role?.toLowerCase() || formData.role.toLowerCase();
    navigate(`/${roleRoute}`);
  };

  // Show OTP verification screen
  if (step === 'otp') {
    return (
      <OTPVerification
        email={formData.email}
        type="login"
        onVerified={handleOTPVerified}
        onBack={() => setStep('form')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="grid md:grid-cols-2 min-h-[600px]">
          {/* Left Panel - Blue Section */}
          <div className="bg-blue-600 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
            </div>

            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">MediCheck</h1>
              <p className="text-blue-100 text-lg md:text-xl">Your Digital Health Partner</p>
            </div>

            {/* Logo Box */}
            <div className="relative z-10 flex justify-center items-center flex-1 py-8">
              <div className="bg-white rounded-2xl p-8 shadow-2xl">
                <img
                  src="/logo.jpg"
                  alt="MediCheck Logo"
                  className="h-40 w-auto object-contain"
                />
              </div>
            </div>

            {/* OTP Info */}
            <div className="relative z-10 bg-blue-500/30 rounded-lg p-4">
              <p className="text-blue-100 text-sm flex items-center gap-2">
                <KeyRound className="w-4 h-4" />
                Passwordless login available with OTP
              </p>
            </div>
          </div>

          {/* Right Panel - White Section */}
          <div className="bg-white p-8 md:p-12 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Welcome Back <span className="text-yellow-400">👋</span>
              </h2>

              {/* Login Method Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
                <button
                  type="button"
                  onClick={() => setLoginMethod('password')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${loginMethod === 'password'
                    ? 'bg-white shadow text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMethod('otp')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${loginMethod === 'otp'
                    ? 'bg-white shadow text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  OTP Login
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={loginMethod === 'password' ? handlePasswordLogin : handleOTPLogin} className="space-y-6">
                {/* Role Selection - Only for password login */}
                {loginMethod === 'password' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Role
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      >
                        <span className="text-gray-900 font-medium">{formData.role}</span>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showRoleDropdown ? 'transform rotate-180' : ''}`} />
                      </button>

                      {showRoleDropdown && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setShowRoleDropdown(false)}
                          ></div>
                          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                            {roles.map((r, idx) => {
                              const Icon = r.icon;
                              return (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => handleRoleSelect(r.id)}
                                  className={`w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center space-x-3 ${formData.role === r.id ? 'bg-blue-50 text-blue-600' : 'text-gray-900'
                                    } ${idx !== roles.length - 1 ? 'border-b border-gray-100' : ''}`}
                                >
                                  <Icon className="w-5 h-5 flex-shrink-0" />
                                  <div className="text-left">
                                    <div className="font-medium text-sm">{r.label}</div>
                                    <div className="text-xs text-gray-500">{r.desc}</div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Email Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                </div>

                {/* Password Input - Only for password login */}
                {loginMethod === 'password' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {loginMethod === 'otp' ? 'Sending OTP...' : 'Logging in...'}
                    </>
                  ) : (
                    loginMethod === 'otp' ? 'Send OTP' : 'Login'
                  )}
                </button>
              </form>

              {/* Register Link */}
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">
                    Register Now
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;