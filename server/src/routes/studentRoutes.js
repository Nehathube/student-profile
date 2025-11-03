const router = require('express').Router();
const upload = require('../middleware/upload');
const validateStudent = require('../middleware/validation');
const requireAuth = require('../middleware/auth');
const {
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');

router.use(requireAuth);

router.post('/', upload.single('photo'), validateStudent, createStudent);
router.get('/', listStudents);
router.get('/:id', getStudent);
router.put('/:id', upload.single('photo'), validateStudent, updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;
