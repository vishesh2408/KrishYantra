import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(' ')[1];
  }
  // else if (req.cookies.token) {
  //   token = req.cookies.token;
  // }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    req.user = await User.findById(decoded.id);

    if (!req.user) {
        return res.status(401).json({ success: false, error: 'User not found' });
    }

    // Ensure the token's role is valid for this user
    if (decoded.role && !req.user.roles.includes(decoded.role)) {
         return res.status(401).json({ success: false, error: 'Role in token is no longer valid' });
    }

    // Set the active role for this request context
    if (decoded.role) {
        req.user.role = decoded.role;
    } else {
        // Fallback for old tokens or default
        req.user.role = req.user.roles[0]; 
    }

    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};
