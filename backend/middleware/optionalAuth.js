const jwt = require('jsonwebtoken');

// Middleware that sets req.user if a valid token is provided but does not block requests without token
module.exports = function (req, res, next) {
  const token = req.header('x-auth-token');
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
  } catch (err) {
    // Invalid token — ignore and continue as guest
    req.user = null;
  }

  next();
};
