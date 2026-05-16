// server/models/calculation.js
const mongoose = require('mongoose');

const calculationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'accountType' 
  },
  accountType: {
    type: String,
    required: true,
    enum: ['user', 'factory', 'User', 'Factory']
  },
  totalCO2: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  
  emissionsFromDiet: { type: Number, default: 0 },
  emissionsFromTransport: { type: Number, default: 0 },
  emissionsFromElectricity: { type: Number, default: 0 },
  emissionsFromFlights: { type: Number, default: 0 },

  emissionsFromIndustrial: { type: Number, default: 0 },
  emissionsFromFuel: { type: Number, default: 0 },
  emissionsFromWaste: { type: Number, default: 0 },
  emissionsFromFleet: { type: Number, default: 0 }
});

module.exports = mongoose.model('Calculation', calculationSchema);