const buildHierarchyController = require('../utils/crudFactory');

module.exports = buildHierarchyController('course', {
  parentField: 'semesterId',
  childRelation: 'resources',
  useSlug: false,
});
