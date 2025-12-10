const express = require('express');
const router = express.Router();
const { registerUser, authUser, updateBusinessProfile, getBusinessProfile } = require('../controllers/authController');

// Standard Auth
router.post('/signup', registerUser);
router.post('/login', authUser);

// Business Profile
router.get('/profile/:userId', getBusinessProfile);
router.put('/profile/:userId', updateBusinessProfile);

// Password Reset (Placeholder)
router.post('/forgot-password', (req, res) => {
    res.json({ message: "Reset link sent to email" });
});

module.exports = router;