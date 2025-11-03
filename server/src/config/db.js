const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_profiles';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    mongoose.connection.on('error', err => {
      console.error('MongoDB connection error', err);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB', error);
    process.exit(1);
  }
};

module.exports = connectDB;
