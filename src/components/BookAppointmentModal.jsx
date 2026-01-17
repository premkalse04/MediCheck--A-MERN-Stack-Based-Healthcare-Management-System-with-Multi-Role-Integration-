import React, { useState, useEffect } from 'react';
import {
    X,
    ChevronLeft,
    ChevronRight,
    Calendar,
    Clock,
    User,
    Star,
    Stethoscope,
    Heart,
    Baby,
    Smile,
    Activity,
    Users,
    Check,
    AlertCircle,
    Loader2
} from 'lucide-react';

const CATEGORIES = [
    { id: 'general', label: 'General Physician', icon: Stethoscope, color: 'bg-blue-500' },
    { id: 'cardiologist', label: 'Cardiologist', icon: Heart, color: 'bg-red-500' },
    { id: 'gynecologist', label: 'Gynecologist', icon: Baby, color: 'bg-pink-500' },
    { id: 'dentist', label: 'Dentist', icon: Smile, color: 'bg-cyan-500' },
    { id: 'physiotherapist', label: 'Physiotherapist', icon: Activity, color: 'bg-green-500' },
    { id: 'other', label: 'Others', icon: Users, color: 'bg-purple-500' },
];

const BookAppointmentModal = ({ isOpen, onClose, onSuccess }) => {
    const [step, setStep] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [slots, setSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState(false);

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setSelectedCategory(null);
            setSelectedDoctor(null);
            setSelectedDate('');
            setSelectedSlot(null);
            setSlots([]);
            setError('');
            setBookingSuccess(false);
        }
    }, [isOpen]);

    // Fetch doctors when category is selected
    useEffect(() => {
        if (selectedCategory) {
            fetchDoctors(selectedCategory.id);
        }
    }, [selectedCategory]);

    // Fetch slots when doctor and date are selected
    useEffect(() => {
        if (selectedDoctor && selectedDate) {
            fetchSlots(selectedDoctor._id, selectedDate);
        }
    }, [selectedDoctor, selectedDate]);

    const fetchDoctors = async (category) => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/doctors/category/${category}`);
            const data = await res.json();
            if (data.success) {
                setDoctors(data.data);
                if (data.data.length === 0) {
                    setError('No doctors available in this category. Please try another category.');
                }
            } else {
                setError('Failed to load doctors');
            }
        } catch (err) {
            setError('Failed to load doctors. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchSlots = async (doctorId, date) => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/appointments/slots/${doctorId}/${date}`);
            const data = await res.json();
            if (data.success) {
                setSlots(data.data);
            } else {
                setError('Failed to load available slots');
            }
        } catch (err) {
            setError('Failed to load slots. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleBookAppointment = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/appointments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    doctorId: selectedDoctor._id,
                    category: selectedCategory.id,
                    date: selectedDate,
                    timeSlot: selectedSlot
                })
            });

            const data = await res.json();
            if (data.success) {
                setBookingSuccess(true);
                setTimeout(() => {
                    onSuccess && onSuccess(data.data);
                    onClose();
                }, 2000);
            } else {
                setError(data.message || 'Failed to book appointment');
            }
        } catch (err) {
            setError('Failed to book appointment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getMinDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    const getMaxDate = () => {
        const maxDate = new Date();
        maxDate.setDate(maxDate.getDate() + 30);
        return maxDate.toISOString().split('T')[0];
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl transform transition-all">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            {step > 1 && !bookingSuccess && (
                                <button
                                    onClick={() => setStep(step - 1)}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                            )}
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Book Appointment</h2>
                                <p className="text-sm text-gray-500">
                                    {step === 1 && 'Select a category'}
                                    {step === 2 && 'Choose a doctor'}
                                    {step === 3 && 'Pick date & time'}
                                    {step === 4 && 'Confirm booking'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="px-6 pt-4">
                        <div className="flex gap-2">
                            {[1, 2, 3, 4].map((s) => (
                                <div
                                    key={s}
                                    className={`h-1.5 flex-1 rounded-full transition-colors ${s <= step ? 'bg-blue-600' : 'bg-gray-200'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 min-h-[400px]">
                        {error && (
                            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                                <AlertCircle className="w-5 h-5" />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Step 1: Category Selection */}
                        {step === 1 && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {CATEGORIES.map((cat) => {
                                    const Icon = cat.icon;
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => {
                                                setSelectedCategory(cat);
                                                setStep(2);
                                            }}
                                            className="group p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:shadow-lg transition-all flex flex-col items-center gap-3 text-center"
                                        >
                                            <div className={`w-14 h-14 ${cat.color} rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform`}>
                                                <Icon className="w-7 h-7" />
                                            </div>
                                            <span className="font-medium text-gray-900">{cat.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Step 2: Doctor Selection */}
                        {step === 2 && (
                            <div>
                                {loading ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                                    </div>
                                ) : doctors.length === 0 ? (
                                    <div className="text-center py-12">
                                        <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500">No doctors found in this category</p>
                                        <button
                                            onClick={() => setStep(1)}
                                            className="mt-4 text-blue-600 hover:underline"
                                        >
                                            Choose another category
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-4 max-h-[400px] overflow-y-auto">
                                        {doctors.map((doctor) => (
                                            <div
                                                key={doctor._id}
                                                onClick={() => {
                                                    setSelectedDoctor(doctor);
                                                    setStep(3);
                                                }}
                                                className={`p-4 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md ${selectedDoctor?._id === doctor._id
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-gray-200 hover:border-blue-300'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                                                        {doctor.name?.charAt(0) || 'D'}
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                                                        <p className="text-sm text-gray-600">{doctor.specialization}</p>
                                                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                                            <span>{doctor.experience} years exp.</span>
                                                            <span className="flex items-center gap-1">
                                                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                                                {doctor.rating}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight className="w-5 h-5 text-gray-400" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Step 3: Date & Time Selection */}
                        {step === 3 && (
                            <div className="space-y-6">
                                {/* Date Picker */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Calendar className="w-4 h-4 inline mr-2" />
                                        Select Date
                                    </label>
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => {
                                            setSelectedDate(e.target.value);
                                            setSelectedSlot(null);
                                        }}
                                        min={getMinDate()}
                                        max={getMaxDate()}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                {/* Time Slots */}
                                {selectedDate && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Clock className="w-4 h-4 inline mr-2" />
                                            Select Time Slot
                                        </label>
                                        {loading ? (
                                            <div className="flex items-center justify-center py-8">
                                                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                                                <span className="ml-2 text-gray-500">Loading available slots...</span>
                                            </div>
                                        ) : slots.length === 0 ? (
                                            <div className="text-center py-8 bg-gray-50 rounded-lg">
                                                <Clock className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                                <p className="text-gray-500">No slots available for this date.</p>
                                                <p className="text-sm text-gray-400 mt-1">Please try another date.</p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                                                {slots.map((slot) => (
                                                    <button
                                                        key={slot.time}
                                                        onClick={() => slot.available && setSelectedSlot(slot.time)}
                                                        disabled={!slot.available}
                                                        className={`p-3 rounded-lg text-sm font-medium transition-all ${!slot.available
                                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed line-through'
                                                            : selectedSlot === slot.time
                                                                ? 'bg-blue-600 text-white shadow-md'
                                                                : 'bg-gray-50 border border-gray-200 hover:border-blue-500 hover:bg-blue-50'
                                                            }`}
                                                    >
                                                        {slot.time}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Continue Button */}
                                {selectedDate && selectedSlot && (
                                    <button
                                        onClick={() => setStep(4)}
                                        className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                        Continue
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Step 4: Confirmation */}
                        {step === 4 && !bookingSuccess && (
                            <div className="space-y-6">
                                <div className="bg-gray-50 rounded-xl p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Appointment Summary</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                                            <span className="text-gray-600">Category</span>
                                            <span className="font-medium">{selectedCategory?.label}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                                            <span className="text-gray-600">Doctor</span>
                                            <span className="font-medium">{selectedDoctor?.name}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-200">
                                            <span className="text-gray-600">Date</span>
                                            <span className="font-medium">
                                                {new Date(selectedDate).toLocaleDateString('en-US', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                            <span className="text-gray-600">Time</span>
                                            <span className="font-medium">{selectedSlot}</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleBookAppointment}
                                    disabled={loading}
                                    className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Booking...
                                        </>
                                    ) : (
                                        <>
                                            <Check className="w-5 h-5" />
                                            Confirm Appointment
                                        </>
                                    )}
                                </button>
                            </div>
                        )}

                        {/* Success Screen */}
                        {bookingSuccess && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
                                    <Check className="w-10 h-10 text-green-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                    Appointment Scheduled!
                                </h3>
                                <p className="text-gray-600 mb-4">
                                    Your appointment has been successfully booked.
                                </p>
                                <p className="text-sm text-gray-500">
                                    Redirecting to dashboard...
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookAppointmentModal;
