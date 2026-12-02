
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const adminAuth = require('../config/firebaseAdmin');
// REGISTER A NEW USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check whether all fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide name, email and password'
      });
    }

    // Check whether the email is already registered
    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered'
      });
    }

    // Encrypt the password before storing it
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Registration failed',
      error: error.message
    });
  }
};


// LOGIN AN EXISTING USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    // Find user using email
    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Compare entered password with stored hashed password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Login failed',
      error: error.message
    });
  }
};


// LOGIN OR REGISTER USING FIREBASE PHONE AUTHENTICATION
const phoneLogin = async (req, res) => {
  try {
    const { idToken, name } = req.body;

    if (!idToken) {
      return res.status(400).json({
        message: 'Firebase ID token is required'
      });
    }

    // Verify the Firebase ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    const phoneNumber = decodedToken.phone_number;

    if (!phoneNumber) {
      return res.status(401).json({
        message: 'Verified phone number not found'
      });
    }

    // Find an existing account using the verified phone number
    let user = await User.findOne({ phoneNumber });

    // Create an account if this phone number is new
    if (!user) {
      user = await User.create({
        name: name?.trim() || 'ExpenseMate User',
        phoneNumber,
        phoneVerified: true
      });
    }

    // Generate the existing ExpenseMate JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Phone login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email || null,
        phoneNumber: user.phoneNumber
      }
    });

  } catch (error) {
    console.error('Phone login error:', error);

    return res.status(401).json({
      message: 'Phone authentication failed'
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  phoneLogin
};
