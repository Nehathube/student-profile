require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Student = require('../src/models/Student');

(async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_profiles';
    await mongoose.connect(uri);
    const exists = await Student.findOne({ email: 'alice@example.com' });
    if (exists) {
      console.log('Sample student already exists');
      return;
    }
    const student = await Student.create({
      studentId: '0001',
      firstName: 'Alice',
      lastName: 'Doe',
      fullName: 'Alice Doe',
      dob: new Date('2000-01-01'),
      gender: 'Female',
      email: 'alice@example.com',
      mobile: '1234567890',
      addressLine1: '123 Main St',
      city: 'Metropolis',
      state: 'NY',
      country: 'USA',
      pin: '12345',
      course: 'Computer Science',
      batch: '2024',
      enrollmentDate: new Date('2020-08-15'),
      guardianName: 'John Doe',
      emergencyContactName: 'Jane Doe',
      emergencyContactNumber: '0987654321',
      skills: ['JavaScript'],
      languages: ['English'],
      photoFilename: 'sample.jpg'
    });
    console.log('Inserted student', student.studentId);
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
})();
