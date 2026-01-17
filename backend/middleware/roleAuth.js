export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};

// Specific role middleware functions
export const requireAdmin = requireRole('admin');
export const requireDoctor = requireRole('admin', 'doctor');
export const requirePatient = requireRole('admin', 'doctor', 'patient');
export const requireStore = requireRole('admin', 'store');
export const requireLab = requireRole('admin', 'lab');
export const requireLabOnly = requireRole('lab');

// Middleware to check if user can access their own data or is admin
export const canAccessUser = (req, res, next) => {
  const { userId } = req.params;
  
  if (req.user.role === 'admin') {
    return next();
  }
  
  if (req.user._id.toString() === userId) {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: 'Access denied. You can only access your own data.'
  });
};

// Middleware to check if user can upload reports (doctors and admins only)
export const canUploadReports = requireRole('admin', 'doctor');

// Middleware to check if user can delete users (admins only)
export const canDeleteUsers = requireRole('admin'); 