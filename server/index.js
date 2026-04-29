const express = require('express')
const app = express()
const port = 3000
app.use(express.json())
const bcrypt = require('bcrypt');


const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/test_db')
  .then(() => console.log('Connected to MongoDB successfully!'))
  .catch(err => console.error('Connection error:', err));

  const { Schema } = mongoose;
  const userSchema = new Schema({
    name: String,
    email: String,
    password: String,
  });
  const User = mongoose.model('User', userSchema);

  app.post('/register', async (req, res) => {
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


app.post('/login', async (req, res) => {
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



app.put('/users/:id', async (req, res) => {
  const data = await User.findByIdAndUpdate(req.params.id, req.body)
  res.send('userd updated')
})



app.delete('/users/:id', async (req, res) => {
  const data = await User.findByIdAndDelete(req.params.id)
  res.send('userd deleted')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
