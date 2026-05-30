const Organization = require('../models/Organization');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');


const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const adminEmail = process.env.SUPER_ADMIN_EMAIL;
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD;

    if (email !== adminEmail || password !== adminPassword) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const token = generateToken({
      role: 'SUPER_ADMIN',
      email: adminEmail,
    });

    return sendSuccess(res, 200, 'Login successful', {
      token,
      user: { email: adminEmail, role: 'SUPER_ADMIN' },
    });
  } catch (error) {
    next(error);
  }
};


const createOrganization = async (req, res, next) => {
  try {
    const { name } = req.body;

    const organization = await Organization.create({ name });

    return sendSuccess(res, 201, 'Organization created successfully', { organization });
  } catch (error) {
    next(error);
  }
};


const getOrganizations = async (req, res, next) => {
  try {
    const organizations = await Organization.find().sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Organizations fetched successfully', {
      organizations,
      count: organizations.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, createOrganization, getOrganizations };
