const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(` MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(` MongoDB Connection Error: ${error.message}`);
    console.log(' Server will run without database. Please start MongoDB or use MongoDB Atlas.');
    // Don't exit - let server run without DB for now
  }
};

module.exports = connectDB;
