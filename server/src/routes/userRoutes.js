
const express = require('express');

const router = express.Router();

const {
  registerUser,
  loginUser,
  phoneLogin
} = require('../controllers/userController');

// Register a new user using email and password
router.post('/register', registerUser);

// Login using email and password
router.post('/login', loginUser);

// Login or register using Firebase phone authentication
router.post('/phone-login', phoneLogin);

module.exports = router;
