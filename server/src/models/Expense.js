
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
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

    date: {
      type: Date,
      default: Date.now
    },

    recurringExpense: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RecurringExpense',
      default: null
    },

    recurringOccurrenceDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Prevent the same recurring rule from generating
// the same expense occurrence more than once.
expenseSchema.index(
  {
    recurringExpense: 1,
    recurringOccurrenceDate: 1
  },
  {
    unique: true,
    partialFilterExpression: {
      recurringExpense: { $type: 'objectId' },
      recurringOccurrenceDate: { $type: 'date' }
    }
  }
);

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;
