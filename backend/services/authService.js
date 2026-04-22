import crypto from 'crypto';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';
import { OAuth2Client } from 'google-auth-library';
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const registerUser = async ({ name, email, password, role }) => {
    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
        if (user.isVerified) {
            throw new Error('User already exists');
        }
        
        // Update existing unverified user
        user.name = name;
        user.password = password; 
        user.role = role;
    } else {
        // Create new user
        user = new User({
            name,
            email,
            password,
            role,
        });
    }

    // Generate OTP
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins

    await user.save();

    const message = `Your verification code is: ${otp}\n\nThis code will expire in 10 minutes.`;

    try {
        await sendEmail({
            email: user.email,
            subject: 'Email Verification',
            message,
        });
        return { email: user.email };
    } catch (err) {
        console.log(err);
        throw new Error('Email could not be sent');
    }
};

export const verifyEmailUser = async ({ email, otp }) => {
    const user = await User.findOne({
        email,
        otp,
        otpExpire: { $gt: Date.now() }
    }).select('+otp');

    if (!user) {
        throw new Error('Invalid or expired OTP');
    }

    if (user.otp !== otp) {
         throw new Error('Invalid OTP');
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    return user;
};

export const loginUser = async ({ email, password, role }) => {
    if (!email || !password) {
      throw new Error('Please provide an email and password');
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    if (!user.isVerified) {
        throw new Error('Please verify your email first');
    }

    // Specifically block demo account from advanced roles
    if (email.toLowerCase() === 'tester@krishyantra.ai' && user.roles) {
        user.roles = user.roles.filter(r => r !== 'admin' && r !== 'agronomist');
    }

    // Handle multiple roles
    if (!role && user.roles && user.roles.length > 1) {
        return {
            selectionRequired: true,
            roles: user.roles,
            message: "Select Role"
        };
    }
    
    // If role specified, validate it
    let selectedRole = role;
    if (role && user.roles && !user.roles.includes(role)) {
        throw new Error('Access Denied: You do not have this role');
    }
    
    // Default to first role if single role and not specified
    if (!selectedRole && user.roles && user.roles.length > 0) {
        selectedRole = user.roles[0];
    }

    return {
        selectionRequired: false,
        user,
        role: selectedRole
    };
};

export const getUserById = async (userId) => {
    return await User.findById(userId);
};

export const forgotPasswordUser = async (email) => {
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error('There is no user with that email');
    }

    // Generate OTP
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save({ validateBeforeSave: false });

    const message = `You requested a password reset. Your OTP is: ${otp}\n\nThis OTP is valid for 10 minutes.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset OTP',
        message,
      });
      return true;
    } catch (err) {
      console.log(err);
      user.otp = undefined;
      user.otpExpire = undefined;

      await user.save({ validateBeforeSave: false });

      throw new Error('Email could not be sent');
    }
};

export const resetPasswordUser = async ({ email, otp, password }) => {
    const user = await User.findOne({
      email,
      otp,
      otpExpire: { $gt: Date.now() },
    });

    if (!user) {
      throw new Error('Invalid or expired OTP');
    }

    // Set new password
    user.password = password;
    user.otp = undefined;
    user.otpExpire = undefined;

    await user.save();

    return user;
};

export const updatePasswordUser = async (userId, { currentPassword, newPassword }) => {
    const user = await User.findById(userId).select('+password');

    if (!user) {
        throw new Error('User not found');
    }

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
        throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    return user;
};

export const googleLogin = async (token, role) => {
    const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { name, email, picture, email_verified } = ticket.getPayload();
    console.log(`[GoogleAuth] Email: ${email}, Picture: ${picture}`);

    if (!email_verified) {
        throw new Error('Google email not verified');
    }

    let user = await User.findOne({ email });

    if (user) {
        let isModified = false;
        if (!user.isVerified) {
            user.isVerified = true;
            isModified = true;
        }
        // Always update photo from Google
        if (picture && user.photo !== picture) {
            console.log(`[GoogleAuth] Updating photo for ${email} from ${user.photo} to ${picture}`);
            user.photo = picture;
            isModified = true;
        }
        
        if (isModified) {
            await user.save();
            console.log(`[GoogleAuth] User updated:`, user.photo);
        }
    } else {
        console.log(`[GoogleAuth] Creating new user with photo: ${picture}`);
        const password = crypto.randomBytes(32).toString('hex');
        user = await User.create({
            name,
            email,
            password,
            photo: picture, // Save Google Profile Picture
            isVerified: true,
            roles: ['farmer'],
        });
    }

    // Specifically block demo account from advanced roles
    if (email.toLowerCase() === 'tester@krishyantra.ai' && user.roles) {
        user.roles = user.roles.filter(r => r !== 'admin' && r !== 'agronomist');
    }

    // Handle multiple roles - Logic mirrored from loginUser
    if (!role && user.roles && user.roles.length > 1) {
        return {
            selectionRequired: true,
            roles: user.roles,
            message: "Select Role"
        };
    }
    
    // If role specified, validate it
    let selectedRole = role;
    if (role && user.roles && !user.roles.includes(role)) {
        throw new Error('Access Denied: You do not have this role');
    }
    
    // Default to first role if single role and not specified
    if (!selectedRole && user.roles && user.roles.length > 0) {
        selectedRole = user.roles[0];
    }

    return {
        selectionRequired: false,
        user,
        role: selectedRole
    };
};

export const updateUserDetails = async (userId, fieldsToUpdate) => {
    return await User.findByIdAndUpdate(userId, fieldsToUpdate, {
        new: true,
        runValidators: true
    });
};
