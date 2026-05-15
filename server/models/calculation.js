// server/models/calculation.js
const mongoose = require('mongoose');

const calculationSchema = new mongoose.Schema({
  // Link this calculation to the specific user or factory
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'accountType' // Dynamically reference 'User' or 'Factory' model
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
  
  // --- Individual Specific Fields ---
  emissionsFromDiet: { type: Number, default: 0 },
  emissionsFromTransport: { type: Number, default: 0 },
  emissionsFromElectricity: { type: Number, default: 0 },
  emissionsFromFlights: { type: Number, default: 0 },

  // --- Factory Specific Fields ---
  emissionsFromIndustrial: { type: Number, default: 0 },
  emissionsFromFuel: { type: Number, default: 0 },
  emissionsFromWaste: { type: Number, default: 0 },
  emissionsFromFleet: { type: Number, default: 0 }
});

module.exports = mongoose.model('Calculation', calculationSchema);