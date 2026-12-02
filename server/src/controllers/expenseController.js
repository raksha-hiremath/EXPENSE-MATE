
const Expense = require('../models/Expense');
const processRecurringExpenses = require('../utils/processRecurringExpenses');

// ADD EXPENSE
const addExpense = async (req, res) => {
  try {
    const { amount, category, description, date } = req.body;

    if (
      !amount ||
      Number(amount) <= 0 ||
      !category ||
      !description
    ) {
      return res.status(400).json({
        message: 'Please provide valid amount, category and description'
      });
    }

    const expense = await Expense.create({
      user: req.user.id,
      amount,
      category,
      description,
      date: date || Date.now()
    });

    return res.status(201).json({
      message: 'Expense added successfully',
      expense
    });
  } catch (error) {
    console.error('Add Expense Error:', error);
    return res.status(500).json({
      message: error.message
    });
  }
};


// GET ALL EXPENSES OF LOGGED-IN USER
const getExpenses = async (req, res) => {
  try {
    // Generate recurring expenses that are due
    await processRecurringExpenses(req.user.id);

    // Fetch all expenses, including recurring ones
    const expenses = await Expense.find({
      user: req.user.id
    }).sort({ date: -1 });

    return res.status(200).json(expenses);
  } catch (error) {
    console.error('Get Expenses Error:', error);
    return res.status(500).json({
      message: error.message
    });
  }
};


// UPDATE EXPENSE
const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!expense) {
      return res.status(404).json({
        message: 'Expense not found'
      });
    }

    return res.status(200).json({
      message: 'Expense updated successfully',
      expense
    });
  } catch (error) {
    console.error('Update Expense Error:', error);
    return res.status(500).json({
      message: error.message
    });
  }
};


// DELETE EXPENSE
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({
        message: 'Expense not found'
      });
    }

    return res.status(200).json({
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    console.error('Delete Expense Error:', error);
    return res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense
};
