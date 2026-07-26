const express = require('express');
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/favorite.controller');

const router = express.Router();

router.get('/', requireAuth, c.list);
router.post('/', requireAuth, c.add);
router.delete('/:resourceId', requireAuth, c.remove);

module.exports = router;
