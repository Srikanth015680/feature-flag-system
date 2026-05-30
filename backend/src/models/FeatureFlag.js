const mongoose = require('mongoose');

const featureFlagSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Feature key is required'],
      trim: true,
      lowercase: true,
      match: [
        /^[a-z0-9_]+$/,
        'Feature key can only contain lowercase letters, numbers, and underscores',
      ],
      minlength: [2, 'Key must be at least 2 characters'],
      maxlength: [100, 'Key cannot exceed 100 characters'],
    },
    enabled: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization ID is required'],
    },
  },
  {
    timestamps: true,
  }
);

featureFlagSchema.index({ key: 1, organizationId: 1 }, { unique: true });

module.exports = mongoose.model('FeatureFlag', featureFlagSchema);
