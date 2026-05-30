const express = require('express');
const router = express.Router();
const {
  getFlags,
  createFlag,
  updateFlag,
  deleteFlag,
  checkFeature,
} = require('../controllers/featureFlagController');
const { verifyJWT, authorizeRole } = require('../middleware/auth');
const { validateFeatureFlag, validateFeatureCheck } = require('../middleware/validation');

router.use(verifyJWT, authorizeRole('ADMIN'));

router.get('/', getFlags);

router.post('/', validateFeatureFlag, createFlag);

router.put('/:id', updateFlag);

router.delete('/:id', deleteFlag);

module.exports = router;
