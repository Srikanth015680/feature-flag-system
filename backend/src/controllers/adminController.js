const User = require('../models/User');
const Organization = require('../models/Organization');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');


const signup = async (req, res, next) => {
  try {
    const { name, email, password, organizationId } = req.body;

    
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return sendError(res, 404, 'Organization not found');
    }

    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 409, 'Email already registered');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'ADMIN',
      organizationId,
    });

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    });

    return sendSuccess(res, 201, 'Admin registered successfully', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        organization: organization.name,
      },
    });
  } catch (error) {
    next(error);
  }
};


const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, role: 'ADMIN' }).select('+password');
    if (!user) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 401, 'Invalid credentials');
    }

    const organization = await Organization.findById(user.organizationId);

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    });

    return sendSuccess(res, 200, 'Login successful', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        organization: organization ? organization.name : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
