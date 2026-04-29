const express = require('express');
const app = express();
const port = 3000;  
const connectDb = require('./connect/connect');
const userRoute = require('./route/user');
const factoryRoute = require('./route/factory');
connectDb();

app.use(express.json());
app.use('/user', userRoute);
app.use('/factory', factoryRoute);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});