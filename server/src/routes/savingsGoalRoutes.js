
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  createSavingsGoal,
  getSavingsGoals,
  updateSavingsGoal,
  deleteSavingsGoal
} = require('../controllers/savingsGoalController');

// CREATE a savings goal
router.post('/', protect, createSavingsGoal);

// GET all savings goals
router.get('/', protect, getSavingsGoals);

// UPDATE a savings goal
router.put('/:id', protect, updateSavingsGoal);

// DELETE a savings goal
router.delete('/:id', protect, deleteSavingsGoal);

module.exports = router;
