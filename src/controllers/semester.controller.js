const buildHierarchyController = require('../utils/crudFactory');

module.exports = buildHierarchyController('semester', {
  parentField: 'levelId',
  childRelation: 'courses',
  useSlug: false,
});
