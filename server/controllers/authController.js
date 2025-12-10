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

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessProfile: user.businessProfile || {}
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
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