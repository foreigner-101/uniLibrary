const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');
const c = require('../controllers/university.controller');

const router = express.Router();

router.get('/', c.list);
router.get('/:id', c.getById);
router.post('/', requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), c.create);
router.patch('/:id', requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), c.update);
router.delete('/:id', requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), c.remove);

module.exports = router;
