const { ApiError } = require('../utils/apiResponse');

// Usage: requireRole('ADMIN', 'SUPER_ADMIN')
// Must run after requireAuth so req.user is populated.
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  if (!allowedRoles.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to perform this action');
  }
  next();
};

module.exports = { requireRole };
