
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  createRecurringExpense,
  getRecurringExpenses,
  updateRecurringExpenseStatus,
  deleteRecurringExpense
} = require('../controllers/recurringExpenseController');

// Create a recurring expense
router.post('/', protect, createRecurringExpense);

// Get all recurring expenses
router.get('/', protect, getRecurringExpenses);

// Pause or resume a recurring expense
router.patch('/:id/status', protect, updateRecurringExpenseStatus);

// Delete a recurring expense
router.delete('/:id', protect, deleteRecurringExpense);

module.exports = router;
