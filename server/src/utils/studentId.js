const Student = require('../models/Student');

const pad = value => value.toString().padStart(4, '0');

const generateStudentId = async () => {
  const latest = await Student.findOne().sort({ studentId: -1 }).lean();
  if (!latest) {
    return '0001';
  }
  const next = parseInt(latest.studentId, 10) + 1;
  return pad(next);
};

module.exports = generateStudentId;
