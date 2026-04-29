const e = require('express');
const mongoose = require('mongoose');

const { Schema } = mongoose;
const factorySchema = new Schema({
    name: String,   
    email: String,
    location: String,
    password: String,
});
const Factory = mongoose.model('Factory', factorySchema);
module.exports = Factory;