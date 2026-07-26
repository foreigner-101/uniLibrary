const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, ApiError } = require('../utils/apiResponse');

// GET /api/favorites  (current user's favorites)
const list = asyncHandler(async (req, res) => {
  const favorites = await prisma.favorite.findMany({
    where: { userId: req.user.id },
    include: { resource: { include: { course: true } } },
    orderBy: { createdAt: 'desc' },
  });
  ok(res, favorites);
});

// POST /api/favorites  { resourceId }
const add = asyncHandler(async (req, res) => {
  const { resourceId } = req.body;
  const existing = await prisma.favorite.findUnique({
    where: { userId_resourceId: { userId: req.user.id, resourceId } },
  });
  if (existing) throw new ApiError(409, 'Already in favorites');

  const favorite = await prisma.favorite.create({
    data: { userId: req.user.id, resourceId },
  });
  created(res, favorite);
});

// DELETE /api/favorites/:resourceId
const remove = asyncHandler(async (req, res) => {
  await prisma.favorite.delete({
    where: { userId_resourceId: { userId: req.user.id, resourceId: req.params.resourceId } },
  });
  ok(res, null, 'Removed from favorites');
});

module.exports = { list, add, remove };
