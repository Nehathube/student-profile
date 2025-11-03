require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Student = require('../src/models/Student');

(async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_profiles';
    await mongoose.connect(uri);
    const students = await Student.find().sort({ createdAt: -1 }).lean();
    const outputPath = path.join(__dirname, '..', 'students.json');
    fs.writeFileSync(outputPath, JSON.stringify(students, null, 2));
    console.log(`Wrote ${students.length} students to ${outputPath}`);
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
})();
