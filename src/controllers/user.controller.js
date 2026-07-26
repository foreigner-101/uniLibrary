const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { ok, ApiError } = require('../utils/apiResponse');

const sanitize = (user) => {
  const { passwordHash, ...safe } = user;
  return safe;
};

// PATCH /api/users/me  { name, profilePicture }
const updateProfile = asyncHandler(async (req, res) => {
  const { name, profilePicture } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, profilePicture },
  });
  ok(res, sanitize(user), 'Profile updated');
});

// PATCH /api/users/me/password  { currentPassword, newPassword }
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });

  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) throw new ApiError(401, 'Current password is incorrect');

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  ok(res, null, 'Password changed');
});

// --- Admin-only ---

// GET /api/users  (Admin, Super Admin)
const list = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  ok(res, users.map(sanitize));
});

// PATCH /api/users/:id/role  { role }  (Super Admin only)
const setRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { role } });
  ok(res, sanitize(user), 'Role updated');
});

module.exports = { updateProfile, changePassword, list, setRole };
