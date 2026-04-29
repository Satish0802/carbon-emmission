const express = require('express');
const bcrypt = require('bcrypt');
const factory = require('../models/factory');
const router = express.Router();
router.post('/register', async (req, res) => {
  //step 1: check if user with the same email already exists
  const factoryExists  = await factory.exists({ email: req.body.email });
    if(factoryExists){
    return res.status(400).send('Email already registered');
    }
    //step 2: hash the password
    req.body.password = await bcrypt.hash(req.body.password, 10);
    //step 3: create the user
    await factory.create(req.body)
    res.send('factory created')
}
)

router.post('/login', async (req, res) => {
  //step 1: check if user with the same email already exists
  const factory  = await factory.findOne({ email: req.body.email });
    if(!factory){
    return res.status(400).send('Factory does not exist');
    }
    //step 2: check if password matches
    const isMatched =  await bcrypt.compare(req.body.password, factory.password);
    if(!isMatched){
    return res.status(400).send('Password is invalid');
    }   
    //step 3: send success response
    res.send('Login successful')
}
)

router.put('/factory/:id', async (req, res) => {
  const data = await factory.findByIdAndUpdate(req.params.id, req.body)
  res.send('factory updated')
})

router.delete('/factory/:id', async (req, res) => {
    const data = await factory.findByIdAndDelete(req.params.id)
    res.send('factory deleted')
})

router.get('/', async (req, res) => {
    const data = await factory.findOne({name: req.query.name});
    if(!data) {
        return res.status(400).send('Factory does not exist');
    }
    res.send(data)
})

module.exports = router;