import * as agronomistService from '../services/agronomistService.js';

// @desc    Submit agronomist application
// @route   POST /api/agronomist
// @access  Private (Farmer)
export const submitApplication = async (req, res) => {
  try {
    const application = await agronomistService.createApplication(req.user.id, req.body, req.file);
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get all applications
// @route   GET /api/agronomist
// @access  Private (Admin)
export const getApplications = async (req, res) => {
  try {
    const applications = await agronomistService.getAllApplications();
    res.status(200).json({ success: true, data: applications });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get my application status
// @route   GET /api/agronomist/me
// @access  Private
export const getMyApplication = async (req, res) => {
  try {
    const application = await agronomistService.getUserApplication(req.user.id);
    res.status(200).json({ success: true, data: application });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update application status (Approve/Reject)
// @route   PUT /api/agronomist/:id
// @access  Private (Admin)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await agronomistService.updateApplication(req.params.id, status, req.user.id);
    res.status(200).json({ success: true, data: application });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, error: err.message });
  }
};

