import Plot from '../models/Plot.js';

// @desc    Get all plots for the logged in user
// @route   GET /api/plots
// @access  Private
export const getPlots = async (req, res) => {
  try {
    const plots = await Plot.find({ userId: req.user.id });
    res.status(200).json({
      success: true,
      count: plots.length,
      data: plots
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get single plot
// @route   GET /api/plots/:id
// @access  Private
export const getPlot = async (req, res) => {
  try {
    const plot = await Plot.findById(req.params.id);

    if (!plot) {
      return res.status(404).json({ success: false, error: 'Plot not found' });
    }

    // Make sure user owns the plot
    if (plot.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to access this plot' });
    }

    res.status(200).json({ success: true, data: plot });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Create new plot
// @route   POST /api/plots
// @access  Private
export const createPlot = async (req, res) => {
  try {
    // Add user to req.body
    req.body.userId = req.user.id;

    const plot = await Plot.create(req.body);

    res.status(201).json({
      success: true,
      data: plot
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ success: false, error: messages });
    }
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Update plot
// @route   PUT /api/plots/:id
// @access  Private
export const updatePlot = async (req, res) => {
  try {
    let plot = await Plot.findById(req.params.id);

    if (!plot) {
      return res.status(404).json({ success: false, error: 'Plot not found' });
    }

    // Make sure user owns the plot
    if (plot.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to update this plot' });
    }

    plot = await Plot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: plot });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Delete plot
// @route   DELETE /api/plots/:id
// @access  Private
export const deletePlot = async (req, res) => {
  try {
    const plot = await Plot.findById(req.params.id);

    if (!plot) {
      return res.status(404).json({ success: false, error: 'Plot not found' });
    }

    // Make sure user owns the plot
    if (plot.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to delete this plot' });
    }

    await plot.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};
