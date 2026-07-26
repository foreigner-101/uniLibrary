const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiResponse');
const { signToken } = require('../utils/jwt');

const sanitize = (user) => {
  const { passwordHash, ...safe } = user;
  return safe;
};

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });

  const token = signToken({ sub: user.id, role: user.role });
  created(res, { user: sanitize(user), token }, 'Account created');
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) throw new ApiError(401, 'Invalid email or password');

  const token = signToken({ sub: user.id, role: user.role });
  ok(res, { user: sanitize(user), token }, 'Logged in');
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  ok(res, { user: req.user });
});

module.exports = { register, login, me };
