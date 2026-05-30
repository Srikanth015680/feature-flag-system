const { validationResult, body } = require('express-validator');
const { sendError } = require('../utils/response');


const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 422, 'Validation failed', errors.array());
  }
  next();
};


const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

const validateSignup = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be 2–50 characters'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('organizationId')
    .notEmpty()
    .withMessage('Organization ID is required')
    .isMongoId()
    .withMessage('Invalid organization ID format'),
  handleValidationErrors,
];

const validateOrganization = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Organization name must be 2–100 characters'),
  handleValidationErrors,
];

const validateFeatureFlag = [
  body('key')
    .trim()
    .toLowerCase()
    .matches(/^[a-z0-9_]+$/)
    .withMessage('Key can only contain lowercase letters, numbers, underscores')
    .isLength({ min: 2, max: 100 })
    .withMessage('Key must be 2–100 characters'),
  body('enabled')
    .optional()
    .isBoolean()
    .withMessage('Enabled must be a boolean'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  handleValidationErrors,
];

const validateFeatureCheck = [
  body('organizationId')
    .notEmpty()
    .withMessage('Organization ID is required')
    .isMongoId()
    .withMessage('Invalid organization ID format'),
  body('featureKey')
    .notEmpty()
    .withMessage('Feature key is required')
    .trim(),
  handleValidationErrors,
];

module.exports = {
  validateLogin,
  validateSignup,
  validateOrganization,
  validateFeatureFlag,
  validateFeatureCheck,
};
