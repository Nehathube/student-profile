const dayjs = require('dayjs');
const Student = require('../models/Student');
const generateStudentId = require('../utils/studentId');
const { deleteFile } = require('../utils/file');

const buildFullName = ({ firstName, lastName }) => {
  if (lastName) {
    return `${firstName.trim()} ${lastName.trim()}`;
  }
  return firstName.trim();
};

const formatDocument = doc => {
  const student = doc.toObject();
  if (student.dob) {
    student.dob = dayjs(student.dob).format('YYYY-MM-DD');
  }
  if (student.enrollmentDate) {
    student.enrollmentDate = dayjs(student.enrollmentDate).format('YYYY-MM-DD');
  }
  student.photoUrl = `/uploads/students/${student.photoFilename}`;
  student.skills = student.skills || [];
  student.languages = student.languages || [];
  student.socialLinks = student.socialLinks || {};
  return student;
};

const validateArrays = body => {
  const toArray = value => {
    if (Array.isArray(value)) {
      return value.filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
      return value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);
    }
    return [];
  };
  return {
    ...body,
    skills: toArray(body.skills),
    languages: toArray(body.languages)
  };
};

const prepareStudentPayload = raw => {
  const payload = validateArrays({ ...raw });
  if (payload.percentage === '' || payload.percentage === null) {
    delete payload.percentage;
  } else if (typeof payload.percentage === 'string') {
    payload.percentage = Number(payload.percentage);
  }
  if (!payload.guardianEmail) {
    delete payload.guardianEmail;
  }
  if (!payload.bloodGroup) {
    delete payload.bloodGroup;
  }
  if (payload.socialLinks && Object.keys(payload.socialLinks).length === 0) {
    delete payload.socialLinks;
  }
  return payload;
};

const createStudent = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Photo is required' });
  }
  try {
    const payload = prepareStudentPayload(req.body);
    const studentId = await generateStudentId();
    const data = {
      ...payload,
      studentId,
      photoFilename: req.file.filename,
      fullName: payload.fullName || buildFullName(payload),
      socialLinks: payload.socialLinks
    };
    const existingEmail = await Student.findOne({ email: data.email });
    if (existingEmail) {
      deleteFile(req.file.filename);
      return res.status(400).json({ message: 'Email already exists' });
    }
    const student = await Student.create(data);
    return res.status(201).json(formatDocument(student));
  } catch (error) {
    deleteFile(req.file?.filename);
    return res.status(500).json({ message: 'Failed to create student', error: error.message });
  }
};

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listStudents = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const rawPageSize = parseInt(req.query.pageSize, 10) || 10;
    const pageSize = Math.max(Math.min(rawPageSize, 50), 1);
    const sortKey = req.query.sort === 'name' ? { fullName: 1 } : { createdAt: -1 };
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const filter = {};
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { studentId: regex },
        { fullName: regex },
        { email: regex },
        { mobile: regex },
        { course: regex },
        { batch: regex },
        { city: regex }
      ];
    }

    const total = await Student.countDocuments(filter);
    const totalPages = Math.max(Math.ceil(total / pageSize), 1);
    const currentPage = Math.min(page, totalPages);
    const skip = (currentPage - 1) * pageSize;

    const students = await Student.find(filter)
      .sort(sortKey)
      .skip(skip)
      .limit(pageSize);
    const formatted = students.map(formatDocument);
    return res.json({ data: formatted, total, page: currentPage, pageSize });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch students', error: error.message });
  }
};

const resolveStudent = async rawId => {
  const trimmed = (rawId || '').trim();
  const isObjectId = /^[a-fA-F0-9]{24}$/.test(trimmed);
  const query = isObjectId ? { _id: trimmed } : { studentId: trimmed };
  const student = await Student.findOne(query);
  if (student) {
    return student;
  }
  if (!isObjectId && trimmed.length < 4) {
    return Student.findOne({ studentId: trimmed.padStart(4, '0') });
  }
  return null;
};

const getStudent = async (req, res) => {
  try {
    const student = await resolveStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    const formatted = formatDocument(student);
    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch student', error: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findOne(/^[a-fA-F0-9]{24}$/.test(id) ? { _id: id } : { studentId: id });
    if (!student) {
      deleteFile(req.file?.filename);
      return res.status(404).json({ message: 'Student not found' });
    }
    if (req.body.email && req.body.email !== student.email) {
      const exists = await Student.findOne({ email: req.body.email });
      if (exists) {
        deleteFile(req.file?.filename);
        return res.status(400).json({ message: 'Email already exists' });
      }
    }
    const payload = prepareStudentPayload(req.body);
    const updates = {
      ...payload,
      fullName: payload.fullName || buildFullName({ ...student.toObject(), ...payload })
    };
    if (!updates.skills) {
      updates.skills = [];
    }
    if (!updates.languages) {
      updates.languages = [];
    }
    if (!updates.socialLinks) {
      updates.socialLinks = undefined;
    }
    if (req.file) {
      deleteFile(student.photoFilename);
      updates.photoFilename = req.file.filename;
    }
    student.set(updates);
    await student.save();
    return res.json(formatDocument(student));
  } catch (error) {
    deleteFile(req.file?.filename);
    return res.status(500).json({ message: 'Failed to update student', error: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findOne(/^[a-fA-F0-9]{24}$/.test(id) ? { _id: id } : { studentId: id });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    await student.deleteOne();
    deleteFile(student.photoFilename);
    return res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete student', error: error.message });
  }
};

module.exports = {
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent
};
