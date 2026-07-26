const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/apiResponse');

// GET /api/search?q=...
// Searches resources by title/author, and courses by code/name, then
// returns resources with their full hierarchy context so the UI can
// show "University > Faculty > Programme > Course" breadcrumbs.
const search = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return ok(res, { resources: [], courses: [] });

  const [resources, courses] = await Promise.all([
    prisma.resource.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { author: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: {
        course: {
          include: {
            semester: {
              include: {
                level: {
                  include: {
                    programme: { include: { faculty: { include: { university: true } } } },
                  },
                },
              },
            },
          },
        },
      },
      take: 30,
    }),
    prisma.course.findMany({
      where: {
        OR: [
          { code: { contains: q, mode: 'insensitive' } },
          { name: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: { resources: true },
      take: 30,
    }),
  ]);

  ok(res, { resources, courses });
});

module.exports = { search };
