const slugify = require('slugify');
const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created } = require('./apiResponse');
const { ApiError } = require('./apiResponse');

/**
 * Builds standard list/get/create/update/delete handlers for one of the
 * hierarchy models (University, Faculty, Programme, Level, Semester,
 * Course). All of these share the same shape: an optional parent foreign
 * key, a name, and (for most of them) a slug.
 *
 * @param {string} modelName   Prisma model property, e.g. 'university'
 * @param {object} opts
 *   parentField: e.g. 'universityId' (null for top-level University)
 *   childRelation: name of the include for nested children, e.g. 'faculties'
 *   useSlug: whether this model has a slug field (default true)
 */
function buildHierarchyController(modelName, opts = {}) {
  const { parentField = null, childRelation = null, useSlug = true } = opts;
  const model = prisma[modelName];

  const list = asyncHandler(async (req, res) => {
    const where = parentField && req.query[parentField] ? { [parentField]: req.query[parentField] } : {};
    const items = await model.findMany({
      where,
      include: childRelation ? { [childRelation]: true } : undefined,
      orderBy: { name: 'asc' },
    });
    ok(res, items);
  });

  const getById = asyncHandler(async (req, res) => {
    const item = await model.findUnique({
      where: { id: req.params.id },
      include: childRelation ? { [childRelation]: true } : undefined,
    });
    if (!item) throw new ApiError(404, `${modelName} not found`);
    ok(res, item);
  });

  const create = asyncHandler(async (req, res) => {
    const data = { ...req.body };
    delete data.createdById; // never trust a client-supplied owner
    if (useSlug && data.name) {
      data.slug = slugify(data.name, { lower: true, strict: true });
    }
    data.createdById = req.user.id;
    const item = await model.create({ data });
    created(res, item);
  });

  const update = asyncHandler(async (req, res) => {
    const existing = await model.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new ApiError(404, `${modelName} not found`);
    if (req.user.role !== 'SUPER_ADMIN' && existing.createdById !== req.user.id) {
      throw new ApiError(403, `You can only edit ${modelName} entries you created yourself`);
    }

    const data = { ...req.body };
    delete data.createdById; // ownership never changes via this endpoint
    if (useSlug && data.name) {
      data.slug = slugify(data.name, { lower: true, strict: true });
    }
    const item = await model.update({ where: { id: req.params.id }, data });
    ok(res, item, 'Updated');
  });

  const remove = asyncHandler(async (req, res) => {
    const existing = await model.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new ApiError(404, `${modelName} not found`);
    if (req.user.role !== 'SUPER_ADMIN' && existing.createdById !== req.user.id) {
      throw new ApiError(403, `You can only delete ${modelName} entries you created yourself`);
    }

    await model.delete({ where: { id: req.params.id } });
    ok(res, null, 'Deleted');
  });

  return { list, getById, create, update, remove };
}

module.exports = buildHierarchyController;
