const express = require('express');
const router = express.Router();
const { checkFeature } = require('../controllers/featureFlagController');
const { validateFeatureCheck } = require('../middleware/validation');

router.post('/check', validateFeatureCheck, checkFeature);

module.exports = router;
