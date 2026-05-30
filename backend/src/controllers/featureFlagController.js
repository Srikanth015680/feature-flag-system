const FeatureFlag = require('../models/FeatureFlag');
const { sendSuccess, sendError } = require('../utils/response');


const getFlags = async (req, res, next) => {
  try {
    const { organizationId } = req.user;
    const flags = await FeatureFlag.find({ organizationId }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Feature flags fetched', {
      flags,
      count: flags.length,
    });
  } catch (error) {
    next(error);
  }
};


const createFlag = async (req, res, next) => {
  try {
    const { organizationId } = req.user;
    const { key, enabled, description } = req.body;

    const existing = await FeatureFlag.findOne({ key: key.toLowerCase(), organizationId });
    if (existing) {
      return sendError(res, 409, `Feature key "${key}" already exists in your organization`);
    }

    const flag = await FeatureFlag.create({
      key: key.toLowerCase(),
      enabled: enabled ?? false,
      description: description || '',
      organizationId,
    });

    return sendSuccess(res, 201, 'Feature flag created', { flag });
  } catch (error) {
    next(error);
  }
};


const updateFlag = async (req, res, next) => {
  try {
    const { organizationId } = req.user;
    const { id } = req.params;
    const { enabled, description } = req.body;

    const flag = await FeatureFlag.findOne({ _id: id, organizationId });
    if (!flag) {
      return sendError(res, 404, 'Feature flag not found or access denied');
    }

    if (enabled !== undefined) flag.enabled = enabled;
    if (description !== undefined) flag.description = description;
    await flag.save();

    return sendSuccess(res, 200, 'Feature flag updated', { flag });
  } catch (error) {
    next(error);
  }
};


const deleteFlag = async (req, res, next) => {
  try {
    const { organizationId } = req.user;
    const { id } = req.params;

    const flag = await FeatureFlag.findOneAndDelete({ _id: id, organizationId });
    if (!flag) {
      return sendError(res, 404, 'Feature flag not found or access denied');
    }

    return sendSuccess(res, 200, 'Feature flag deleted', { deletedId: id });
  } catch (error) {
    next(error);
  }
};


const checkFeature = async (req, res, next) => {
  try {
    const { organizationId, featureKey } = req.body;

    const flag = await FeatureFlag.findOne({
      organizationId,
      key: featureKey.toLowerCase().trim(),
    });

    if (!flag) {
      return sendSuccess(res, 200, 'Feature check complete', {
        featureKey,
        enabled: false,
        exists: false,
      });
    }

    return sendSuccess(res, 200, 'Feature check complete', {
      featureKey: flag.key,
      enabled: flag.enabled,
      exists: true,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFlags, createFlag, updateFlag, deleteFlag, checkFeature };
