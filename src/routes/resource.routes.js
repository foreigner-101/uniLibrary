const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const c = require('../controllers/resource.controller');

const router = express.Router();

router.get('/', c.list);
router.get('/:id', c.getById);
router.post('/', requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), upload.single('cover'), c.create);
router.patch('/:id', requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), upload.single('cover'), c.update);
router.delete('/:id', requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), c.remove);
router.post('/:id/report', requireAuth, c.report);

module.exports = router;
