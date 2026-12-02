
const RecurringExpense = require('../models/RecurringExpense');
const Expense = require('../models/Expense');

const addDays = (date, days) => {
  const nextDate = new Date(date);
  nextDate.setUTCDate(nextDate.getUTCDate() + days);
  return nextDate;
};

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

const processRecurringExpenses = async (userId) => {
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
        if (error.code !== 11000) {
          throw error;
        }
      }

      dueDate = getNextDate(dueDate, rule.frequency);
    }

    rule.nextRunDate = dueDate;
    await rule.save();
  }
};

module.exports = processRecurringExpenses;
