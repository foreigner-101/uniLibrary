const buildHierarchyController = require('../utils/crudFactory');

module.exports = buildHierarchyController('university', {
  childRelation: 'faculties',
});
