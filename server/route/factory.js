const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Factory = require('../models/factory');
const verifyToken = require('../authentication/authentication');
const router = express.Router();

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const factoryExists = await Factory.exists({ email: req.body.email });
    if (factoryExists) {
      return res.status(400).send('Email already registered');
    }
    req.body.password = await bcrypt.hash(req.body.password, 10);
    await Factory.create(req.body);
    res.send('Factory created');
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// LOGIN — returns JWT token + factory data
router.post('/login', async (req, res) => {
  try {
    const factoryDoc = await Factory.findOne({ email: req.body.email }); 
    if (!factoryDoc) {
      return res.status(400).send('Factory does not exist');
    }
    const isMatched = await bcrypt.compare(req.body.password, factoryDoc.password);
    if (!isMatched) {
      return res.status(400).send('Password is invalid');
    }

    const token = jwt.sign(
      { factoryId: factoryDoc._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: factoryDoc._id,
        name: factoryDoc.name,
        email: factoryDoc.email,
        location: factoryDoc.location,
        type: 'factory',       
      }
    });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.get('/me', verifyToken, async (req, res) => {
  try {
    const factoryDoc = await Factory.findById(req.user.factoryId).select('-password');
    res.json(factoryDoc);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.put('/:id', async (req, res) => {
  try {
    await Factory.findByIdAndUpdate(req.params.id, req.body);
    res.send('Factory updated');
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Factory.findByIdAndDelete(req.params.id);
    res.send('Factory deleted');
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.get('/:name', async (req, res) => {
  try {
    const data = await Factory.findOne({ name: req.params.name });
    if (!data) {
      return res.status(400).send('Factory does not exist');
    }
    res.send(data);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;