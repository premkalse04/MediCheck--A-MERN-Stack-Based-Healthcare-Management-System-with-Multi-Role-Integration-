import React from 'react';

const Footer = () => (
  <footer className="bg-white border-t border-gray-200 mt-12 text-gray-700 font-sans">
    <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:justify-between md:space-x-8 space-y-8 md:space-y-0">
        {/* Column 1: Platform Name & Description */}
        <div className="md:w-1/3">
          <h2 className="text-2xl font-bold text-primary-600 mb-2">MediCheck</h2>
          <p className="text-gray-600 text-sm">A modern platform for patients, doctors, labs, and medical stores to manage healthcare efficiently and securely.</p>
        </div>
        {/* Column 2: Quick Links */}
        <div className="md:w-1/3">
          <h3 className="text-lg font-semibold mb-2">Quick Links</h3>
          <ul className="space-y-1 text-sm">
            <li><a href="/" className="hover:text-primary-600 transition">Home</a></li>
            <li><a href="/about" className="hover:text-primary-600 transition">About Us</a></li>
            <li><a href="/contact" className="hover:text-primary-600 transition">Contact</a></li>
            <li><a href="/faqs" className="hover:text-primary-600 transition">FAQs</a></li>
          </ul>
        </div>
        {/* Column 3: Contact Info */}
        <div className="md:w-1/3">
          <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
          <ul className="text-sm space-y-1">
            <li>Email: <a href="mailto:support@Medicheck.com" className="hover:text-primary-600 transition">support@MediCheck.com</a></li>
            <li>Phone: <a href="tel:+91-8888826456" className="hover:text-primary-600 transition">+91 88888882465</a></li>
            <li>Address: Vadodara,Gujrat, 39091</li>
          </ul>
        </div>
      </div>
      <div className="mt-8 flex flex-col md:flex-row md:items-center md:justify-between text-xs text-gray-500 space-y-2 md:space-y-0">
        <div>© {new Date().getFullYear()} MediCheck. All rights reserved.</div>
        <div className="text-right">💬 Need help? <span className="font-medium text-primary-600">Ask our AI Support</span></div>
      </div>
    </div>
  </footer>
);

export default Footer; 