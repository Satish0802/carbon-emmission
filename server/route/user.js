const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/user');
const router = express.Router();

router.post('/register', async (req, res) => {
  //step 1: check if user with the same email already exists
  const userExists  = await User.exists({ email: req.body.email }); 
    if(userExists){
    return res.status(400).send('Email already registered');
    }
    //step 2: hash the password
    req.body.password = await bcrypt.hash(req.body.password, 10);
    //step 3: create the user
    await User.create(req.body)
    res.send('users created')
})

router.post('/login', async (req, res) => {
  //step 1: check if user with the same email already exists
  const user  = await User.findOne({ email: req.body.email });
    if(!user){
    return res.status(400).send('User does not exist');
    }
    //step 2: check if password matches
    const isMatched =  await bcrypt.compare(req.body.password, user.password);
    if(!isMatched){
    return res.status(400).send('Password is invalid');
    }
    //step 3: send success response
    res.send('Login successful')
})

router.put('/users/:id', async (req, res) => {
  const data = await User.findByIdAndUpdate(req.params.id, req.body)
  res.send('userd updated')
})

router.delete('/users/:id', async (req, res) => {
    const data = await User.findByIdAndDelete(req.params.id)
    res.send('userd deleted')
})

module.exports = router;