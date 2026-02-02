const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Register user (for initial setup)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, studentId, program, yearOfGraduation, department } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      studentId,
      program,
      yearOfGraduation,
      department
    });

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
          program: user.program,
          yearOfGraduation: user.yearOfGraduation
        },
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Login user - WITH DEBUG LOGGING
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(' LOGIN ATTEMPT - Email:', email, 'Password length:', password?.length);

    if (!email || !password) {
      console.log(' Missing email or password');
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      console.log(' USER NOT FOUND:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log(' USER FOUND - Email:', user.email, 'Role:', user.role);
    console.log(' Stored password hash (first 20 chars):', user.password.substring(0, 20) + '...');

    // Check password using the instance method
    console.log(' Validating password...');
    const isPasswordValid = await user.validatePassword(password);
    console.log(' PASSWORD VALIDATION RESULT:', isPasswordValid);

    if (!isPasswordValid) {
      console.log(' INVALID PASSWORD for:', email);
      
      // Test direct bcrypt comparison for debugging
      const directCompare = await bcrypt.compare(password, user.password);
      console.log(' DIRECT BCRYPT COMPARE RESULT:', directCompare);
      
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log(' LOGIN SUCCESSFUL for:', email);

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
          program: user.program,
          yearOfGraduation: user.yearOfGraduation
        },
        token
      }
    });

  } catch (error) {
    console.error(' LOGIN ERROR:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user data'
    });
  }
});

// Logout
router.post('/logout', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

module.exports = router;


