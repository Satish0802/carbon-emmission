const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Factory = require('../models/factory');
const verifyToken = require('../authentication/authentication');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const factoryExists = await Factory.exists({ email: req.body.email });
    if (factoryExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const createdFactory = await Factory.create({
      name: req.body.name,
      email: req.body.email,
      location: req.body.location,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { factoryId: createdFactory._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: createdFactory._id,
        name: createdFactory.name,
        email: createdFactory.email,
        location: createdFactory.location,
        type: 'factory',
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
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