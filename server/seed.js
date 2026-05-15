const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Adjust these paths to point to where your models are actually saved
const User = require('./models/user'); 
const Factory = require('./models/factory');
const Calculation = require('./models/calculation');

const MONGO_URI = 'mongodb://127.0.0.1:27017/carvondb'; 

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to Database...');

    await User.deleteMany({});
    await Factory.deleteMany({});
    await Calculation.deleteMany({});
    console.log('Cleared existing data...');

    const saltRounds = 10;

    // --- 1. Seed Users ---
    const usersData = [
      { name: 'Alex Johnson', email: 'alex@example.com', password: 'password123' },
      { name: 'Sarah Lee', email: 'sarah@example.com', password: 'password123' },
      { name: 'David Kim', email: 'david@example.com', password: 'password123' },
      { name: 'Emma Wilson', email: 'emma@example.com', password: 'password123' }
    ];

    for (let user of usersData) {
      user.password = await bcrypt.hash(user.password, saltRounds);
    }
    const createdUsers = await User.insertMany(usersData);
    console.log('Users seeded...');

    // --- 2. Seed Factories ---
    const factoriesData = [
      { name: 'Apex Manufacturing', email: 'contact@apex.com', location: 'New York, NY', password: 'factorypass1' },
      { name: 'Green Valley Textiles', email: 'info@greenvalley.com', location: 'Austin, TX', password: 'factorypass2' }
    ];

    for (let factory of factoriesData) {
      factory.password = await bcrypt.hash(factory.password, saltRounds);
    }
    const createdFactories = await Factory.insertMany(factoriesData);
    console.log('Factories seeded...');

    // --- 3. Seed History (Calculations) ---
    // We create multiple entries per user across different months to show "History"
    const calculationsData = [
      // ALEX'S HISTORY (Improving over 3 months)
      {
        userId: createdUsers[0]._id, accountType: 'User', totalCO2: 1500,
        emissionsFromDiet: 400, emissionsFromTransport: 600, emissionsFromElectricity: 500,
        date: new Date('2026-01-15')
      },
      {
        userId: createdUsers[0]._id, accountType: 'User', totalCO2: 1300,
        emissionsFromDiet: 350, emissionsFromTransport: 500, emissionsFromElectricity: 450,
        date: new Date('2026-02-15')
      },
      {
        userId: createdUsers[0]._id, accountType: 'User', totalCO2: 1100,
        emissionsFromDiet: 300, emissionsFromTransport: 400, emissionsFromElectricity: 400,
        date: new Date('2026-03-15')
      },

      // SARAH'S HISTORY (High travel month)
      {
        userId: createdUsers[1]._id, accountType: 'User', totalCO2: 900,
        emissionsFromDiet: 200, emissionsFromTransport: 300, emissionsFromElectricity: 400,
        date: new Date('2026-02-10')
      },
      {
        userId: createdUsers[1]._id, accountType: 'User', totalCO2: 2500,
        emissionsFromDiet: 200, emissionsFromTransport: 300, emissionsFromElectricity: 400, emissionsFromFlights: 1600,
        date: new Date('2026-03-10')
      },

      // EMMA'S RECENT DATA
      {
        userId: createdUsers[3]._id, accountType: 'User', totalCO2: 750,
        emissionsFromDiet: 150, emissionsFromTransport: 200, emissionsFromElectricity: 400,
        date: new Date('2026-04-01')
      },

      // FACTORY HISTORY (Monthly Audit Trail)
      {
        userId: createdFactories[0]._id, accountType: 'Factory', totalCO2: 50000,
        emissionsFromIndustrial: 30000, emissionsFromFuel: 15000, emissionsFromWaste: 5000,
        date: new Date('2026-01-01')
      },
      {
        userId: createdFactories[0]._id, accountType: 'Factory', totalCO2: 48000,
        emissionsFromIndustrial: 28000, emissionsFromFuel: 15000, emissionsFromWaste: 5000,
        date: new Date('2026-02-01')
      },
      {
        userId: createdFactories[0]._id, accountType: 'Factory', totalCO2: 42000,
        emissionsFromIndustrial: 25000, emissionsFromFuel: 12000, emissionsFromWaste: 5000,
        date: new Date('2026-03-01')
      }
    ];
    
    await Calculation.insertMany(calculationsData);
    console.log('Calculation history seeded successfully!');

    mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('Error seeding data:', error);
    if (mongoose.connection.readyState !== 0) mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();