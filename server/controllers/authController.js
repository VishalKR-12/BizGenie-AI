const User = require('../models/User');

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessProfile: user.businessProfile || {}
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    console.log('🔐 Login attempt for email:', email);

    // Basic field validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'User credentials not found',
      });
    }

    const user = await User.findOne({ email });

    console.log('🔎 User found?', !!user);

    // User must exist and password must match
    if (!user) {
      console.log('❌ Login failed: user not found');
      return res.status(401).json({
        success: false,
        message: 'User credentials not found',
      });
    }

    const passwordMatch = await user.matchPassword(password);
    console.log('🔑 Password match?', passwordMatch);

    if (!passwordMatch) {
      console.log('❌ Login failed: password mismatch');
      return res.status(401).json({
        success: false,
        message: 'User credentials not found',
      });
    }

    // Successful login
    return res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessProfile: user.businessProfile || {},
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update user business profile
// @route   PUT /api/auth/profile/:userId
// @access  Private
const updateBusinessProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { businessProfile } = req.body;
    
    console.log(`🔄 Updating business profile for user ${userId}...`);
    
    const user = await User.findById(userId);
    
    if (!user) {
      console.log(`❌ User ${userId} not found`);
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.businessProfile = businessProfile;
    await user.save();
    
    console.log(`✅ Business profile updated successfully for user ${userId}`);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      businessProfile: user.businessProfile
    });
  } catch (error) {
    console.error('❌ Business profile update error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user business profile
// @route   GET /api/auth/profile/:userId
// @access  Private
const getBusinessProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      businessProfile: user.businessProfile || {}
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, authUser, updateBusinessProfile, getBusinessProfile };