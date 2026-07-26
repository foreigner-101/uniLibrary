const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, ApiError } = require('../utils/apiResponse');
const { uploadCoverImage } = require('../utils/storage');

// GET /api/resources?courseId=...
const list = asyncHandler(async (req, res) => {
  const { courseId } = req.query;
  const items = await prisma.resource.findMany({
    where: courseId ? { courseId } : {},
    include: { course: true },
    orderBy: { createdAt: 'desc' },
  });
  ok(res, items);
});

// GET /api/resources/:id
const getById = asyncHandler(async (req, res) => {
  const item = await prisma.resource.findUnique({
    where: { id: req.params.id },
    include: { course: true },
  });
  if (!item) throw new ApiError(404, 'Resource not found');
  ok(res, item);
});

// POST /api/resources  (multipart/form-data, field "cover" optional)
const create = asyncHandler(async (req, res) => {
  const { title, author, type, externalLink, courseId } = req.body;

  if (!title || !externalLink || !courseId) {
    throw new ApiError(422, 'title, externalLink, and courseId are required');
  }

  const trimmedCourseId = String(courseId).trim();
  const course = await prisma.course.findUnique({ where: { id: trimmedCourseId } });
  if (!course) {
    throw new ApiError(404, `No course found with ID "${trimmedCourseId}" — double-check you copied the right Course ID`);
  }

  const coverImageUrl = req.file ? await uploadCoverImage(req.file) : null;

  const resource = await prisma.resource.create({
    data: {
      title,
      author,
      type: type || 'book',
      externalLink,
      courseId: trimmedCourseId,
      coverImageUrl,
      addedById: req.user?.id,
    },
  });
  created(res, resource);
});

// PATCH /api/resources/:id
const update = asyncHandler(async (req, res) => {
  const existing = await prisma.resource.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, 'Resource not found');
  if (req.user.role !== 'SUPER_ADMIN' && existing.addedById !== req.user.id) {
    throw new ApiError(403, 'You can only edit resources you added yourself');
  }

  const data = { ...req.body };
  delete data.addedById; // ownership never changes via this endpoint
  if (req.file) data.coverImageUrl = await uploadCoverImage(req.file);

  const resource = await prisma.resource.update({
    where: { id: req.params.id },
    data,
  });
  ok(res, resource, 'Updated');
});

// DELETE /api/resources/:id
const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.resource.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, 'Resource not found');
  if (req.user.role !== 'SUPER_ADMIN' && existing.addedById !== req.user.id) {
    throw new ApiError(403, 'You can only delete resources you added yourself');
  }

  await prisma.resource.delete({ where: { id: req.params.id } });
  ok(res, null, 'Deleted');
});

// POST /api/resources/:id/report  { reason }
const report = asyncHandler(async (req, res) => {
  const report = await prisma.reportedLink.create({
    data: {
      resourceId: req.params.id,
      userId: req.user.id,
      reason: req.body.reason,
    },
  });
  created(res, report, 'Reported — thanks, our team will review it');
});

module.exports = { list, getById, create, update, remove, report };
