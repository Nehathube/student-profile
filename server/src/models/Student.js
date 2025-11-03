const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{4}$/
    },
    firstName: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 50
    },
    lastName: {
      type: String,
      maxlength: 50
    },
    fullName: {
      type: String,
      required: true,
      maxlength: 101
    },
    dob: {
      type: Date,
      required: true
    },
    gender: {
      type: String,
      required: true,
      enum: ['Male', 'Female', 'Other']
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    mobile: {
      type: String,
      required: true,
      match: /^\d{10}$/
    },
    alternateMobile: {
      type: String,
      match: /^\d{10}$/
    },
    addressLine1: {
      type: String,
      required: true
    },
    addressLine2: String,
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    },
    pin: {
      type: String,
      required: true,
      match: /^\d{4,10}$/
    },
    course: {
      type: String,
      required: true
    },
    batch: {
      type: String,
      required: true
    },
    enrollmentDate: {
      type: Date,
      required: true
    },
    rollNumber: String,
    guardianName: {
      type: String,
      required: true
    },
    emergencyContactName: {
      type: String,
      required: true
    },
    emergencyContactNumber: {
      type: String,
      required: true,
      match: /^\d{10}$/
    },
    guardianEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
    },
    skills: {
      type: [String],
      default: []
    },
    languages: {
      type: [String],
      default: []
    },
    previousEducation: String,
    percentage: Number,
    hobbies: String,
    socialLinks: {
      linkedIn: String,
      github: String,
      portfolio: String
    },
    photoFilename: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Student', studentSchema);
