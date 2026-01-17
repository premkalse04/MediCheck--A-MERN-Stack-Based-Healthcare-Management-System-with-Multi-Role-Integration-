import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Stethoscope,
  Microscope,
  Store,
  Settings,
  UserCircle
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    navigate('/login');
  };

  const getRoleIcon = (role) => {
    const roleKey = role?.toLowerCase();
    switch (roleKey) {
      case 'patient':
        return <User className="w-5 h-5" />;
      case 'doctor':
        return <Stethoscope className="w-5 h-5" />;
      case 'store':
        return <Store className="w-5 h-5" />;
      case 'lab':
        return <Microscope className="w-5 h-5" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  const getRoleColor = (role) => {
    const roleKey = role?.toLowerCase();
    switch (roleKey) {
      case 'patient':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'doctor':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'store':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'lab':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleDashboardPath = (role) => {
    const roleKey = role?.toLowerCase();
    return `/${roleKey}`;
  };

  const formatRole = (role) => {
    if (!role) return '';
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <Link
            to={isAuthenticated ? getRoleDashboardPath(user?.role) : '/'}
            className="flex items-center gap-3 group"
          >
            <img
              src="/logo.jpg"
              alt="MediCheck Logo"
              className="h-10 w-auto object-contain"
            />
            <span className="text-xl font-bold text-blue-600 hidden sm:inline">
              MediCheck
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {!isAuthenticated ? (
              // Public navigation for non-authenticated users
              <>
                <nav className="flex items-center gap-6">
                  <a href="#features" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Features</a>
                  <a href="#benefits" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Benefits</a>
                  <a href="#contact" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Contact</a>
                </nav>
                <Link
                  to="/login"
                  className="inline-flex items-center px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 shadow-md hover:shadow-lg transition-all"
                >
                  Login
                </Link>
              </>
            ) : (
              // Authenticated user navigation
              <>
                {/* Dashboard Link */}
                <Link
                  to={getRoleDashboardPath(user?.role)}
                  className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Dashboard
                </Link>

                {/* Role Badge */}
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${getRoleColor(user?.role)}`}>
                  {getRoleIcon(user?.role)}
                  <span>{formatRole(user?.role)}</span>
                </div>

                {/* Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="hidden lg:block text-left">
                      <p className="text-sm font-medium text-gray-900 truncate max-w-[120px]">
                        {user?.name || 'User'}
                      </p>
                      <p className="text-xs text-gray-500 truncate max-w-[120px]">
                        {user?.email || ''}
                      </p>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                      {/* User Info Header */}
                      <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {user?.name || 'User'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {user?.email || ''}
                            </p>
                          </div>
                        </div>
                        <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${getRoleColor(user?.role)}`}>
                          {getRoleIcon(user?.role)}
                          <span>{formatRole(user?.role)}</span>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-1">
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate(getRoleDashboardPath(user?.role));
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <UserCircle className="w-4 h-4 text-gray-500" />
                          <span>Profile Details</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            // Settings page - for future implementation
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Settings className="w-4 h-4 text-gray-500" />
                          <span>Settings</span>
                        </button>
                      </div>

                      {/* Logout */}
                      <div className="border-t border-gray-100 py-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4 animate-in slide-in-from-top-2 duration-200">
            {!isAuthenticated ? (
              <div className="space-y-3">
                <a href="#features" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Features</a>
                <a href="#benefits" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Benefits</a>
                <a href="#contact" className="block px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Contact</a>
                <Link
                  to="/login"
                  className="block mx-4 px-4 py-2.5 text-center rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Login
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {/* User Info */}
                <div className="px-4 py-3 bg-gray-50 rounded-lg mx-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                  </div>
                  <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${getRoleColor(user?.role)}`}>
                    {getRoleIcon(user?.role)}
                    <span>{formatRole(user?.role)}</span>
                  </div>
                </div>

                {/* Menu Items */}
                <Link
                  to={getRoleDashboardPath(user?.role)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg mx-4"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <UserCircle className="w-5 h-5 text-gray-500" />
                  <span>Dashboard</span>
                </Link>
                <button
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg mx-4"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Settings className="w-5 h-5 text-gray-500" />
                  <span>Settings</span>
                </button>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg mx-4"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;