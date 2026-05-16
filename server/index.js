require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 8000;

const connectDb = require('./connect/connect');
const userRoute = require('./route/user');
const factoryRoute = require('./route/factory');
const newsRoutes = require('./route/news');

connectDb();

app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true,               
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use('/news', newsRoutes);
app.use('/user', userRoute);
app.use('/factory', factoryRoute);
app.use('/calculation', require('./route/calculation'));
app.use('/profile', require('./route/profile'));

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});