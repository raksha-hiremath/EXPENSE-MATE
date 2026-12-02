
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      unique: true
    },

    password: {
      type: String,
      minlength: 6
    },

    phoneNumber: {
      type: String,
      trim: true,
      sparse: true,
      unique: true
    },

    phoneVerified: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Require email and password together for email-based accounts.
// Phone-only accounts must have a verified phone number.
userSchema.pre('validate', function () {
  const hasEmail = Boolean(this.email);
  const hasPassword = Boolean(this.password);
  const hasVerifiedPhone = Boolean(this.phoneNumber && this.phoneVerified);

  if (hasEmail !== hasPassword) {
    this.invalidate(
      'email',
      'Email and password must be provided together.'
    );
  }

  if (!hasEmail && !hasVerifiedPhone) {
    this.invalidate(
      'phoneNumber',
      'A verified phone number is required for phone-only accounts.'
    );
  }
});

const User = mongoose.model('User', userSchema);

module.exports = User;
