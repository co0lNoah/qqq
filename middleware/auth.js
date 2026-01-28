const jwt = require('jsonwebtoken');
const User = require('../../models/User');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token is required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key', async (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    try {
      // Verify that the user still exists in the database
      const foundUser = await User.findById(user.userId);
      if (!foundUser) {
        return res.status(403).json({ error: 'User no longer exists' });
      }
      
      req.user = user;
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      res.status(500).json({ error: 'Server error during authentication' });
    }
  });
};

module.exports = authenticateToken;