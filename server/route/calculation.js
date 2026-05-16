const express = require('express');
const router = express.Router();
const Calculation = require('../models/calculation');
const verifyToken = require('../authentication/authentication');

router.post('/', verifyToken, async (req, res) => {
  try {
    console.log("Decoded Token User Data:", req.user);
    const formattedAccountType = req.body.accountType === 'factory' ? 'Factory' : 'User';

    const newCalculation = new Calculation({
      ...req.body,
      userId: req.user.userId || req.user._id || req.user.id || req.user.factoryId,
      accountType: formattedAccountType
    });

    const savedCalc = await newCalculation.save();
    res.status(201).json(savedCalc);
  } catch (err) {
    console.error("Error saving calculation:", err.message); 
    res.status(500).json({ 
      message: 'Failed to save calculation data', 
      error: err.message 
    });
  }
});

router.get('/history', verifyToken, async (req, res) => {
  try {
    console.log("--- FETCHING HISTORY ---");
    console.log("Token Payload:", req.user);
    const idToSearch = req.user.userId || req.user._id || req.user.id || req.user.factoryId;
    console.log("Searching Database for userId:", idToSearch);

    const history = await Calculation.find({ userId: idToSearch }).sort({ date: -1 });
    
    console.log(`Found ${history.length} records!`);
    res.json(history);
  } catch (err) {
    console.error("!!! ERROR FETCHING HISTORY !!!", err.message);
    res.status(500).json({ message: 'Failed to fetch history', error: err.message });
  }
});

module.exports = router;