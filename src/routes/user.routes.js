const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');
const c = require('../controllers/user.controller');

const router = express.Router();

router.patch('/me', requireAuth, c.updateProfile);
router.patch('/me/password', requireAuth, c.changePassword);

// Super Admin only — regular Admins never see or manage the user list
router.get('/', requireAuth, requireRole('SUPER_ADMIN'), c.list);
router.patch('/:id/role', requireAuth, requireRole('SUPER_ADMIN'), c.setRole);

module.exports = router;
