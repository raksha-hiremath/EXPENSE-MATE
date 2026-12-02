
const RecurringExpense = require('../models/RecurringExpense');
const Expense = require('../models/Expense');

// ADD DAYS TO A DATE
const addDays = (date, days) => {
  const nextDate = new Date(date);
  nextDate.setUTCDate(nextDate.getUTCDate() + days);
  return nextDate;
};


// ADD ONE MONTH WHILE PRESERVING THE DAY WHEN POSSIBLE
const addMonth = (date) => {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  const nextMonth = month + 1;
  const lastDay = new Date(
    Date.UTC(year, nextMonth + 1, 0)
  ).getUTCDate();

  return new Date(Date.UTC(
    year,
    nextMonth,
    Math.min(day, lastDay),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds()
  ));
};


// CALCULATE NEXT OCCURRENCE
const getNextDate = (date, frequency) => {
  if (frequency === 'daily') {
    return addDays(date, 1);
  }

  if (frequency === 'weekly') {
    return addDays(date, 7);
  }

  if (frequency === 'monthly') {
    return addMonth(date);
  }

  throw new Error('Invalid recurring frequency');
};


// GENERATE ALL DUE EXPENSES
const generateDueExpenses = async (userId) => {
  const now = new Date();

  const recurringRules = await RecurringExpense.find({
    user: userId,
    isActive: true,
    nextRunDate: { $lte: now }
  });

  for (const rule of recurringRules) {
    let dueDate = new Date(rule.nextRunDate);

    while (dueDate <= now) {
      try {
        await Expense.create({
          user: rule.user,
          amount: rule.amount,
          category: rule.category,
          description: rule.description,
          date: dueDate,
          recurringExpense: rule._id,
          recurringOccurrenceDate: dueDate
        });
      } catch (error) {
        // Ignore duplicate occurrences.
        if (error.code !== 11000) {
          throw error;
        }
      }

      // Move to the next scheduled occurrence.
      dueDate = getNextDate(dueDate, rule.frequency);
    }

    rule.nextRunDate = dueDate;
    await rule.save();
  }
};


// CREATE A RECURRING EXPENSE
const createRecurringExpense = async (req, res) => {
  try {
    const {
      amount,
      category,
      description,
      frequency,
      startDate
    } = req.body;

    const expenseAmount = Number(amount);

    if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
      return res.status(400).json({
        message: 'Please provide a valid expense amount'
      });
    }

    if (
      typeof category !== 'string' ||
      !category.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: 'Please provide a valid category and description'
      });
    }

    if (!['daily', 'weekly', 'monthly'].includes(frequency)) {
      return res.status(400).json({
        message: 'Frequency must be daily, weekly or monthly'
      });
    }

    const parsedStartDate = startDate
      ? new Date(startDate)
      : new Date();

    if (Number.isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({
        message: 'Please provide a valid start date'
      });
    }

    const recurringExpense = await RecurringExpense.create({
      user: req.user.id,
      amount: expenseAmount,
      category: category.trim(),
      description: description.trim(),
      frequency,
      startDate: parsedStartDate,
      nextRunDate: parsedStartDate
    });

    return res.status(201).json({
      message: 'Recurring expense created successfully',
      recurringExpense
    });

  } catch (error) {
    console.error('Create Recurring Expense Error:', error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// GET RECURRING EXPENSES AND GENERATE DUE ENTRIES
const getRecurringExpenses = async (req, res) => {
  try {
    await generateDueExpenses(req.user.id);

    const recurringExpenses = await RecurringExpense.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json(recurringExpenses);

  } catch (error) {
    console.error('Get Recurring Expenses Error:', error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// PAUSE OR RESUME A RECURRING EXPENSE
const updateRecurringExpenseStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'Please provide a valid active status'
      });
    }

    const recurringExpense = await RecurringExpense.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        isActive
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!recurringExpense) {
      return res.status(404).json({
        message: 'Recurring expense not found'
      });
    }

    return res.status(200).json({
      message: isActive
        ? 'Recurring expense resumed successfully'
        : 'Recurring expense paused successfully',
      recurringExpense
    });

  } catch (error) {
    console.error('Update Recurring Expense Error:', error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// DELETE A RECURRING EXPENSE
const deleteRecurringExpense = async (req, res) => {
  try {
    const recurringExpense = await RecurringExpense.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!recurringExpense) {
      return res.status(404).json({
        message: 'Recurring expense not found'
      });
    }

    return res.status(200).json({
      message: 'Recurring expense deleted successfully'
    });

  } catch (error) {
    console.error('Delete Recurring Expense Error:', error);

    return res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  createRecurringExpense,
  getRecurringExpenses,
  updateRecurringExpenseStatus,
  deleteRecurringExpense
};
