
const Budget = require('../models/Budget');

// SET OR UPDATE MONTHLY BUDGET
const setBudget = async (req, res) => {
  try {
    const { amount, month, year } = req.body;

    const budgetAmount = Number(amount);
    const budgetMonth = Number(month);
    const budgetYear = Number(year);

    if (
      !Number.isFinite(budgetAmount) ||
      budgetAmount <= 0 ||
      !Number.isInteger(budgetMonth) ||
      budgetMonth < 1 ||
      budgetMonth > 12 ||
      !Number.isInteger(budgetYear) ||
      budgetYear < 2000
    ) {
      return res.status(400).json({
        message: 'Please provide a valid amount, month and year'
      });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user.id,
        month: budgetMonth,
        year: budgetYear
      },
      {
        $set: {
          amount: budgetAmount
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      message: 'Budget saved successfully',
      budget
    });

  } catch (error) {
    console.error('Set Budget Error:', error);

    return res.status(500).json({
      message: 'Unable to save budget',
      error: error.message
    });
  }
};


// GET USER BUDGETS
const getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({
      user: req.user.id
    }).sort({
      year: -1,
      month: -1
    });

    return res.status(200).json(budgets);

  } catch (error) {
    console.error('Get Budgets Error:', error);

    return res.status(500).json({
      message: 'Unable to fetch budgets',
      error: error.message
    });
  }
};


module.exports = {
  setBudget,
  getBudgets
};
