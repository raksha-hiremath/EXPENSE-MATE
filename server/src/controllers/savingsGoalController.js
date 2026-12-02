
const SavingsGoal = require('../models/SavingsGoal');

// CREATE A NEW SAVINGS GOAL
const createSavingsGoal = async (req, res) => {
  try {
    const { name, targetAmount, savedAmount, targetDate } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Please provide a goal name'
      });
    }

    if (
      !Number.isFinite(Number(targetAmount)) ||
      Number(targetAmount) <= 0
    ) {
      return res.status(400).json({
        message: 'Please provide a valid target amount'
      });
    }

    const saved = savedAmount === undefined ? 0 : Number(savedAmount);

    if (
      !Number.isFinite(saved) ||
      saved < 0 ||
      saved > Number(targetAmount)
    ) {
      return res.status(400).json({
        message: 'Saved amount must be between 0 and the target amount'
      });
    }

    let parsedTargetDate = null;

    if (targetDate) {
      parsedTargetDate = new Date(targetDate);

      if (Number.isNaN(parsedTargetDate.getTime())) {
        return res.status(400).json({
          message: 'Please provide a valid target date'
        });
      }
    }

    const goal = await SavingsGoal.create({
      user: req.user.id,
      name: name.trim(),
      targetAmount: Number(targetAmount),
      savedAmount: saved,
      targetDate: parsedTargetDate
    });

    res.status(201).json({
      message: 'Savings goal created successfully',
      goal
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// GET ALL SAVINGS GOALS FOR LOGGED-IN USER
const getSavingsGoals = async (req, res) => {
  try {
    const goals = await SavingsGoal.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// UPDATE A SAVINGS GOAL
const updateSavingsGoal = async (req, res) => {
  try {
    const { name, targetAmount, savedAmount, targetDate } = req.body;

    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        message: 'Savings goal not found'
      });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          message: 'Please provide a valid goal name'
        });
      }

      goal.name = name.trim();
    }

    if (targetAmount !== undefined) {
      if (
        !Number.isFinite(Number(targetAmount)) ||
        Number(targetAmount) <= 0
      ) {
        return res.status(400).json({
          message: 'Please provide a valid target amount'
        });
      }

      goal.targetAmount = Number(targetAmount);
    }

    if (savedAmount !== undefined) {
      if (
        !Number.isFinite(Number(savedAmount)) ||
        Number(savedAmount) < 0
      ) {
        return res.status(400).json({
          message: 'Please provide a valid saved amount'
        });
      }

      goal.savedAmount = Number(savedAmount);
    }

    if (goal.savedAmount > goal.targetAmount) {
      return res.status(400).json({
        message: 'Saved amount cannot exceed the target amount'
      });
    }

    if (targetDate !== undefined) {
      if (targetDate === null || targetDate === '') {
        goal.targetDate = null;
      } else {
        const parsedDate = new Date(targetDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            message: 'Please provide a valid target date'
          });
        }

        goal.targetDate = parsedDate;
      }
    }

    await goal.save();

    res.status(200).json({
      message: 'Savings goal updated successfully',
      goal
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// DELETE A SAVINGS GOAL
const deleteSavingsGoal = async (req, res) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        message: 'Savings goal not found'
      });
    }

    res.status(200).json({
      message: 'Savings goal deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


module.exports = {
  createSavingsGoal,
  getSavingsGoals,
  updateSavingsGoal,
  deleteSavingsGoal
};
