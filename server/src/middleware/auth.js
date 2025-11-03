const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

const requireAuth = async (req, res, next) => {
  try {
    const bearer = req.headers.authorization;
    const token =
      req.cookies?.token || (bearer && bearer.startsWith('Bearer ') ? bearer.split(' ')[1] : null);
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    req.user = user;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

module.exports = requireAuth;
