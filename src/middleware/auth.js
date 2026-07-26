const { verifyToken } = require('../utils/jwt');
const { ApiError } = require('../utils/apiResponse');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// Requires a valid Bearer token. Attaches `req.user` (without passwordHash).
const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;

  if (!token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new ApiError(401, 'User no longer exists');

  const { passwordHash, ...safeUser } = user;
  req.user = safeUser;
  next();
});

// Optional auth: attaches req.user if a valid token is present, but
// never blocks the request (used for guest-accessible routes that
// behave differently when logged in, e.g. "is this favorited?").
const attachUserIfPresent = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) return next();

  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (user) {
      const { passwordHash, ...safeUser } = user;
      req.user = safeUser;
    }
  } catch (err) {
    // Invalid token on an optional route — just proceed as guest.
  }
  next();
});

module.exports = { requireAuth, attachUserIfPresent };
