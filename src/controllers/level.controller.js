const buildHierarchyController = require('../utils/crudFactory');

module.exports = buildHierarchyController('level', {
  parentField: 'programmeId',
  childRelation: 'semesters',
  useSlug: false,
});
