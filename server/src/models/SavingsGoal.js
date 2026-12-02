
const mongoose = require('mongoose');

const savingsGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    targetAmount: {
      type: Number,
      required: true,
      min: 0.01
    },

    savedAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    targetDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Retrieve goals belonging to a particular user
savingsGoalSchema.index({ user: 1, createdAt: -1 });

const SavingsGoal = mongoose.model(
  'SavingsGoal',
  savingsGoalSchema
);

module.exports = SavingsGoal;
