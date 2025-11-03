require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Student = require('../src/models/Student');

(async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_profiles';
    await mongoose.connect(uri);
    const students = await Student.find().sort({ createdAt: -1 }).limit(10).lean();
    console.log('Total students:', await Student.countDocuments());
    students.forEach(doc => {
      console.log({ id: doc._id.toString(), studentId: doc.studentId, email: doc.email });
    });
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
})();
