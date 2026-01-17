import React from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import {
  Activity,
  Calendar,
  Heart,
  Microscope,
  Shield,
  Store,
  Users,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

// Simple local Button/Card fallbacks
const Button = ({ children, className = "", variant, size, ...props }) => {
  const base = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200";
  const sizeClass = size === "lg" ? "px-8 py-3 text-base" : "px-4 py-2 text-sm";
  const variantClass = 
    variant === "outline" 
      ? "bg-white border-2 border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50" 
      : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl";
  return (
    <button {...props} className={`${base} ${sizeClass} ${variantClass} ${className}`}>
      {children}
    </button>
  );
};

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 ${className}`}>
    {children}
  </div>
);

const LandingPage = () => {
  return (
    <Layout isLanding>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-blue-50 to-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Modern Healthcare Management
              <span className="block mt-2 text-blue-600">
                Made Simple
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              Connect patients, doctors, labs, and medical stores in one seamless platform.
              Manage appointments, prescriptions, and health records with ease.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/login">
                <Button size="lg" className="shadow-lg">
                  Get Started
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-base px-8">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Healthcare Solutions
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage healthcare efficiently in one platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 group">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Patient Portal</h3>
              <p className="text-gray-600 text-sm">
                Book appointments, view medical history, and manage prescriptions
              </p>
            </Card>

            <Card className="p-6 group">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Doctor Dashboard</h3>
              <p className="text-gray-600 text-sm">
                Manage appointments, create prescriptions, and track patient care
              </p>
            </Card>

            <Card className="p-6 group">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Microscope className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Lab Integration</h3>
              <p className="text-gray-600 text-sm">
                Process test orders, upload results, and streamline workflows
              </p>
            </Card>

            <Card className="p-6 group">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Store className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Medical Store</h3>
              <p className="text-gray-600 text-sm">
                Fulfill prescriptions, manage inventory, and track orders
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-gradient-to-b from-white to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Why Choose HealthCarePro?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Built for modern healthcare providers and patients, offering seamless
                coordination and improved outcomes.
              </p>

              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Secure & Compliant</h4>
                    <p className="text-gray-600 text-sm">
                      HIPAA-compliant security with encrypted data storage
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Real-time Updates</h4>
                    <p className="text-gray-600 text-sm">
                      Instant notifications for appointments, prescriptions, and results
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Easy Integration</h4>
                    <p className="text-gray-600 text-sm">
                      Works with existing systems and electronic health records
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">24/7 Support</h4>
                    <p className="text-gray-600 text-sm">
                      Dedicated support team always available to help
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="p-6">
                <Heart className="w-10 h-10 text-blue-600 mb-3" />
                <h4 className="text-2xl font-bold text-gray-900 mb-1">10K+</h4>
                <p className="text-gray-600 text-sm">Active Patients</p>
              </Card>

              <Card className="p-6">
                <Activity className="w-10 h-10 text-blue-600 mb-3" />
                <h4 className="text-2xl font-bold text-gray-900 mb-1">500+</h4>
                <p className="text-gray-600 text-sm">Healthcare Providers</p>
              </Card>

              <Card className="p-6">
                <Calendar className="w-10 h-10 text-blue-600 mb-3" />
                <h4 className="text-2xl font-bold text-gray-900 mb-1">50K+</h4>
                <p className="text-gray-600 text-sm">Appointments Managed</p>
              </Card>

              <Card className="p-6">
                <Shield className="w-10 h-10 text-blue-600 mb-3" />
                <h4 className="text-2xl font-bold text-gray-900 mb-1">100%</h4>
                <p className="text-gray-600 text-sm">HIPAA Compliant</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Healthcare Experience?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of healthcare professionals and patients already using HealthCarePro
          </p>
          <Link to="/login">
            <Button size="lg" className="shadow-lg">
              Get Started Today
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default LandingPage;