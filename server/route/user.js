const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const verifyToken = require('../authentication/authentication');
const router = express.Router();

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const userExists = await User.exists({ email: req.body.email });
    if (userExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const createdUser = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { userId: createdUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// LOGIN — now returns a JWT token + user data
router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(400).send('User does not exist');
    }
    const isMatched = await bcrypt.compare(req.body.password, user.password);
    if (!isMatched) {
      return res.status(400).send('Password is invalid');
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      }
    });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password'); 
    res.json(user);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.put('/:name', async (req, res) => {
  try {
    await User.findOneAndUpdate({ name: req.params.name }, req.body);
    res.send('User updated');
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.delete('/:name', async (req, res) => {
  try {
    await User.findOneAndDelete({ name: req.params.name });
    res.send('User deleted');
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.get('/:name', async (req, res) => {
  try {
    const data = await User.findOne({ name: req.params.name });
    if (!data) {
      return res.status(400).send('User does not exist');
    }
    res.send(data);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;