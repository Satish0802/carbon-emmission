// server/route/profile.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/user');
const Factory = require('../models/factory');
const verifyToken = require('../authentication/authentication');

router.put('/update', verifyToken, async (req, res) => {
  try {
    const { name, email, location, newPassword } = req.body;
    let account;
    if (req.user.factoryId) {
      
      const updateData = { name, email, location };
      if (newPassword) {
        updateData.password = await bcrypt.hash(newPassword, 10);
      }
      account = await Factory.findByIdAndUpdate(req.user.factoryId, updateData, { new: true });
      
    } else {
      
      const userId = req.user.userId || req.user._id || req.user.id;
      const updateData = { name, email };
      if (newPassword) {
        updateData.password = await bcrypt.hash(newPassword, 10);
      }
      account = await User.findByIdAndUpdate(userId, updateData, { new: true });
      
    }

    if (!account) return res.status(404).json({ message: 'Account not found' });
    res.json({
      name: account.name,
      email: account.email,
      type: req.user.factoryId ? 'factory' : 'user',
      location: account.location || null
    });

  } catch (err) {
    console.error("Profile Update Error:", err.message);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

module.exports = router;