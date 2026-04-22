import * as authService from '../services/authService.js';
import { emitToUser } from '../utils/socket.js';

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(200).json({ success: true, data: 'Email sent', email: result.email });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Verify OTP and Register
// @route   POST /api/auth/verifyemail
// @access  Public
export const verifyEmail = async (req, res, next) => {
    try {
        const user = await authService.verifyEmailUser(req.body);
        sendTokenResponse(user, 200, res);
    } catch (err) {
        // Map common errors to status codes
        const status = err.message === 'Invalid or expired OTP' || err.message === 'Invalid OTP' ? 400 : 500;
        res.status(status).json({ success: false, error: err.message });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);

    if (result.selectionRequired) {
        return res.status(200).json({ 
            success: true, 
            selectionRequired: true, 
            roles: result.roles,
            message: result.message 
        });
    }

    sendTokenResponse(result.user, 200, res, result.role);
  } catch (err) {
    const status = err.message === 'Invalid credentials' || err.message === 'Please verify your email first' ? 401 : 400;
    res.status(status).json({ success: false, error: err.message });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user.id);
    
    // Get the active role from the request (set by protect middleware)
    const activeRole = req.user.role;

    res.status(200).json({ 
        success: true, 
        data: {
            ...user.toObject(),
            role: activeRole 
        } 
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPasswordUser(req.body.email);
    res.status(200).json({ success: true, data: 'OTP sent to email' });
  } catch (err) {
    const status = err.message === 'There is no user with that email' ? 404 : 500;
    res.status(status).json({ success: false, error: err.message });
  }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const user = await authService.resetPasswordUser(req.body);
    sendTokenResponse(user, 200, res);
  } catch (err) {
     const status = err.message === 'Invalid or expired OTP' ? 400 : 500;
     res.status(status).json({ success: false, error: err.message });
  }
};
// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
export const updatePassword = async (req, res, next) => {
  try {
    await authService.updatePasswordUser(req.user.id, req.body);
    res.status(200).json({ success: true, data: 'Password updated' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Google Login
// @route   POST /api/auth/google
// @access  Public
export const googleAuth = async (req, res, next) => {
    try {
        const { token, role } = req.body;
        const result = await authService.googleLogin(token, role);

        if (result.selectionRequired) {
            return res.status(200).json({ 
                success: true, 
                selectionRequired: true, 
                roles: result.roles,
                message: result.message 
            });
        }

        sendTokenResponse(result.user, 200, res, result.role);
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
export const updateDetails = async (req, res, next) => {
    try {
        const fieldsToUpdate = {
            name: req.body.name,
            photo: req.body.photo // Base64 or URL
        };

        const user = await authService.updateUserDetails(req.user.id, fieldsToUpdate);
        
        // Emit real-time update
        emitToUser(req.user.id, 'USER_UPDATED', user);
        
        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res, role) => {
  // Create token with specific role
  const token = user.getSignedJwtToken(role);

  const options = {
    expires: new Date(Date.now() + (process.env.JWT_COOKIE_EXPIRE || 30) * 24 * 60 * 60 * 1000),
    httpOnly: true,
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
          ...user._doc,
          role: role // Return the ACTIVE role for frontend context
      }
    });
};
