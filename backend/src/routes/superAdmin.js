const express = require('express');
const router = express.Router();
const { login, createOrganization, getOrganizations } = require('../controllers/superAdminController');
const { verifyJWT, authorizeRole } = require('../middleware/auth');
const { validateLogin, validateOrganization } = require('../middleware/validation');

router.post('/login', validateLogin, login);

router.post('/organizations', verifyJWT, authorizeRole('SUPER_ADMIN'), validateOrganization, createOrganization);

router.get('/organizations', getOrganizations);

module.exports = router;
