// server/route/calculation.js
const express = require('express');
const router = express.Router();
const Calculation = require('../models/calculation');
const verifyToken = require('../authentication/authentication');

// POST: Save a new calculation
// POST: Save a new calculation
router.post('/', verifyToken, async (req, res) => {
  try {
    // Check what property your JWT actually holds
    console.log("Decoded Token User Data:", req.user);

    // Format the accountType to match your Model names ('User' or 'Factory')
    const formattedAccountType = req.body.accountType === 'factory' ? 'Factory' : 'User';

    const newCalculation = new Calculation({
      ...req.body,
      // Fallback to common ID names just in case 'userId' isn't what your JWT uses
      userId: req.user.userId || req.user._id || req.user.id || req.user.factoryId,
      accountType: formattedAccountType
    });

    const savedCalc = await newCalculation.save();
    res.status(201).json(savedCalc);
  } catch (err) {
    // Log the EXACT error to the terminal
    console.error("Error saving calculation:", err.message); 
    
    // Send the exact error message back to the frontend Network tab
    res.status(500).json({ 
      message: 'Failed to save calculation data', 
      error: err.message 
    });
  }
});

// GET: Fetch history for the logged-in user
router.get('/history', verifyToken, async (req, res) => {
  try {
    console.log("--- FETCHING HISTORY ---");
    console.log("Token Payload:", req.user);

    // Look for userId, _id, id, OR factoryId from the token
    const idToSearch = req.user.userId || req.user._id || req.user.id || req.user.factoryId;
    console.log("Searching Database for userId:", idToSearch);

    // Find all calculations for this user/factory
    const history = await Calculation.find({ userId: idToSearch }).sort({ date: -1 });
    
    console.log(`Found ${history.length} records!`);
    res.json(history);
  } catch (err) {
    console.error("!!! ERROR FETCHING HISTORY !!!", err.message);
    res.status(500).json({ message: 'Failed to fetch history', error: err.message });
  }
});

module.exports = router;