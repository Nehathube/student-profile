const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const { signup, login, logout, currentUser } = require('../controllers/authController');

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', requireAuth, currentUser);

module.exports = router;
