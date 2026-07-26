const buildHierarchyController = require('../utils/crudFactory');

module.exports = buildHierarchyController('programme', {
  parentField: 'facultyId',
  childRelation: 'levels',
});
