const buildHierarchyController = require('../utils/crudFactory');

module.exports = buildHierarchyController('faculty', {
  parentField: 'universityId',
  childRelation: 'programmes',
});
