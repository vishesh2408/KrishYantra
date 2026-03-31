import AgronomistProfile from '../models/AgronomistProfile.js';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';

export const createApplication = async (userId, data, file) => {
  const { qualification, experience } = data;

  // Check if application already exists for this user
  const existingApp = await AgronomistProfile.findOne({ user: userId });
  if (existingApp) {
    throw new Error('You have already submitted an application.');
  }

  if (!file) {
    throw new Error('Please upload proof document.');
  }

  const application = await AgronomistProfile.create({
    user: userId,
    qualification,
    experience,
    documents: [file.path],
  });

  return application;
};

export const getAllApplications = async () => {
  // Populate user details since profile doesn't have name/email directly
  return await AgronomistProfile.find({ verificationStatus: 'pending' }).populate('user', 'name email mobile');
};

export const getUserApplication = async (userId) => {
  return await AgronomistProfile.findOne({ user: userId }).sort({ createdAt: -1 });
};

export const updateApplication = async (applicationId, status, reviewerId) => {
  const application = await AgronomistProfile.findById(applicationId);

  if (!application) {
    throw new Error('Application not found');
  }

  application.verificationStatus = status;

  // Track who reviewed
  application.reviewedBy = reviewerId;
  application.reviewedAt = Date.now();

  await application.save();

  const user = await User.findById(application.user);

  if (status === 'approved') {
    // Add agronomist role to user
    if (!user.roles.includes('agronomist')) {
      user.roles.push('agronomist');
      await user.save();
    }

    // Send Email
    await sendEmail({
      email: user.email,
      subject: 'Agronomist Application Approved',
      message: `Congratulations! Your application to join as an Agronomist has been approved. You can now login and select the Agronomist dashboard.`
    });

  } else if (status === 'rejected') {
    await sendEmail({
      email: user.email,
      subject: 'Agronomist Application Update',
      message: `We regret to inform you that your application has been rejected.`
    });
  }

  return application;
};
