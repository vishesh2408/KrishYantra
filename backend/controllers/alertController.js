import Alert from '../models/Alert.js';

// @desc    Get all active alerts
// @route   GET /api/alerts
// @access  Public
export const getAlerts = async (req, res) => {
  console.log('Received request for alerts');
  try {
    const lang = req.query.lang || 'en';
    console.log(`Searching for active alerts in language: ${lang}`);
    const alerts = await Alert.find({ isActive: true, language: lang }).sort({ priority: -1, createdAt: -1 });
    console.log(`Found ${alerts.length} alerts`);
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    console.error('Error fetching alerts:', err.message);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get all alerts (for Admin)
// @route   GET /api/alerts/admin
// @access  Private/Admin
export const getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Create an alert
// @route   POST /api/alerts
// @access  Private/Admin
export const createAlert = async (req, res) => {
  try {
    const alert = await Alert.create(req.body);
    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update an alert
// @route   PUT /api/alerts/:id
// @access  Private/Admin
export const updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    res.status(200).json({ success: true, data: alert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Delete an alert
// @route   DELETE /api/alerts/:id
// @access  Private/Admin
export const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);

    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
