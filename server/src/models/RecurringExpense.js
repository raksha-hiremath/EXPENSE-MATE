
const mongoose = require('mongoose');

const recurringExpenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      required: true
    },

    startDate: {
      type: Date,
      required: true
    },

    nextRunDate: {
      type: Date,
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

recurringExpenseSchema.index({
  user: 1,
  isActive: 1,
  nextRunDate: 1
});

const RecurringExpense = mongoose.model(
  'RecurringExpense',
  recurringExpenseSchema
);

module.exports = RecurringExpense;
