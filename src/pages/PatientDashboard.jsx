import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import BookAppointmentModal from '../components/BookAppointmentModal';
import { Calendar, FileText, Pill, Heart, Clock, MapPin, Plus, User } from 'lucide-react';

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow ${className}`}>
    {children}
  </div>
);

const Button = ({ children, className = "", variant, ...props }) => {
  const base = "inline-flex items-center justify-center rounded-md font-medium transition-colors";
  const variantClass = variant === "outline" ? "bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50" : "bg-primary text-white hover:bg-primary/90";
  return (
    <button {...props} className={`${base} px-4 py-2 text-sm ${variantClass} ${className}`}>
      {children}
    </button>
  );
};

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/appointments/patient', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          // Filter only scheduled (upcoming) appointments
          const upcoming = data.data.filter(apt =>
            apt.status === 'scheduled' && new Date(apt.date) >= new Date()
          );
          setAppointments(upcoming);
        }
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await fetchAppointments();

        // Fetch prescriptions
        const prescriptionsRes = await fetch('/api/prescriptions');
        if (prescriptionsRes.ok) setPrescriptions(await prescriptionsRes.json());
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleBookingSuccess = (newAppointment) => {
    // Refresh appointments list
    fetchAppointments();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="gradient-hero py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">Patient Dashboard</h1>
                <p className="text-muted-foreground">Manage your health and medical records</p>
              </div>
              <button
                onClick={() => setShowBookingModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                Add Appointment
              </button>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Quick Stats */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card>
                <div className="flex items-center space-x-4">
                  <Calendar className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Upcoming Appointments</p>
                    <p className="text-2xl font-bold text-foreground">{appointments.length}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center space-x-4">
                  <Pill className="w-8 h-8 text-secondary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Active Prescriptions</p>
                    <p className="text-2xl font-bold text-foreground">{prescriptions.length}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center space-x-4">
                  <Heart className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Health Score</p>
                    <p className="text-2xl font-bold text-foreground">85%</p>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center space-x-4">
                  <FileText className="w-8 h-8 text-secondary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Medical Records</p>
                    <p className="text-2xl font-bold text-foreground">12</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Appointments Section */}
            <div className="grid lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2">
                <Card>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-foreground flex items-center space-x-2">
                      <Calendar className="w-6 h-6 text-primary" />
                      <span>Upcoming Appointments</span>
                    </h2>
                  </div>
                  <div className="space-y-4">
                    {loading ? (
                      <div className="py-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="text-muted-foreground mt-2">Loading appointments...</p>
                      </div>
                    ) : appointments.length === 0 ? (
                      <div className="py-8 text-center">
                        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-muted-foreground">No appointments scheduled</p>
                        <button
                          onClick={() => setShowBookingModal(true)}
                          className="mt-4 text-blue-600 hover:underline font-medium"
                        >
                          Book your first appointment
                        </button>
                      </div>
                    ) : (
                      appointments.map((apt) => (
                        <div key={apt._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                {apt.doctorName?.charAt(0) || 'D'}
                              </div>
                              <div>
                                <h3 className="font-semibold text-foreground">{apt.doctorName}</h3>
                                <p className="text-sm text-muted-foreground capitalize">{apt.category}</p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(apt.status)}`}>
                              {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-3">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(apt.date)}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4" />
                              <span>{apt.timeSlot}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="w-4 h-4" />
                              <span>{apt.location}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <button
                    onClick={() => setShowBookingModal(true)}
                    className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Book New Appointment
                  </button>
                </Card>
              </div>

              {/* Prescriptions Sidebar */}
              <Card>
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center space-x-2">
                  <Pill className="w-6 h-6 text-secondary" />
                  <span>Prescriptions</span>
                </h2>
                <div className="space-y-4">
                  {prescriptions.length === 0 ? (
                    <p className="text-muted-foreground py-8 text-center">No active prescriptions</p>
                  ) : (
                    prescriptions.map((presc) => (
                      <div key={presc._id} className="border border-gray-200 rounded-lg p-4">
                        <h3 className="font-semibold text-foreground text-sm">{presc.medicationName}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{presc.dosage}</p>
                        <p className="text-xs text-muted-foreground">Expires: {new Date(presc.expiryDate).toLocaleDateString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        </section>
      </div>

      {/* Booking Modal */}
      <BookAppointmentModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onSuccess={handleBookingSuccess}
      />
    </Layout>
  );
};

export default PatientDashboard;
