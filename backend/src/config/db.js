const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/riskglass';
  try {
    await mongoose.connect(uri);
    console.log(`[db] connected to MongoDB at ${uri}`);
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err.message);
    console.error('[db] Make sure MongoDB is running locally, or set MONGO_URI to a reachable instance (e.g. MongoDB Atlas) in backend/.env');
    process.exit(1);
  }
}

module.exports = connectDB;
