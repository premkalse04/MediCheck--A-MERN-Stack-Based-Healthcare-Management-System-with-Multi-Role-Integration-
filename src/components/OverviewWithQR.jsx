import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../context/AuthContext";
import { mockPatients } from "../data/mockData";
import { User, X } from "lucide-react";

const OverviewWithQR = () => {
  const { user } = useAuth();
  const patient =
    user && user.role?.toLowerCase() === "patient"
      ? { ...mockPatients[0], ...user }
      : mockPatients[0];

  const [showModal, setShowModal] = useState(false);
  const [access, setAccess] = useState({
    appointments: true,
    prescriptions: true,
    healthHistory: false,
    nextCheckup: true,
  });

  const shareCode = patient.shareCode || `P${patient.id}1234`;

  const qrPayload = {
    patientId: patient.id,
    name: patient.name,
    allowed: Object.keys(access).filter((key) => access[key]),
    shareCode,
    timestamp: new Date().toISOString(),
  };

  // 🔹 Close modal on ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <div className="card p-6 rounded-xl shadow-md bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Share Access</h3>
        <User className="w-5 h-5 text-purple-600" />
      </div>

      {/* Patient Info */}
      <div className="mb-4 text-sm text-gray-700 space-y-1">
        <p>
          <span className="font-medium">Name:</span> {patient.name}
        </p>
        <p>
          <span className="font-medium">Age:</span> {patient.age}
        </p>
        <p>
          <span className="font-medium">Blood Group:</span> {patient.bloodGroup}
        </p>
      </div>

      <p className="text-sm text-gray-600 mb-3">
        Let doctors scan this QR or use the code to access your records. You
        control what they see.
      </p>

      {/* QR Code */}
      <div
        className="flex justify-center mb-3 cursor-pointer"
        onClick={() => setShowModal(true)}
      >
        <QRCodeSVG value={JSON.stringify(qrPayload)} size={150} />
      </div>

      {/* Share Code */}
      <div className="text-center mb-3">
        <p className="text-gray-700 text-sm">Your Share Code:</p>
        <p className="font-mono font-bold text-lg text-primary-600">
          {shareCode}
        </p>
        <button
          onClick={() => navigator.clipboard.writeText(shareCode)}
          className="mt-1 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Copy
        </button>
      </div>

      {/* Manage Access */}
      <div className="mt-3 text-center">
        <button
          onClick={() => setAccess((prev) => ({ ...prev }))}
          className="px-3 py-1 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          Manage Access
        </button>
      </div>

      {/* QR Zoom Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={() => setShowModal(false)} // close when clicking background
        >
          <div
            className="bg-white p-6 rounded-xl shadow-lg relative"
            onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
          >
            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-red-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>

            <QRCodeSVG value={JSON.stringify(qrPayload)} size={300} />
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewWithQR;
