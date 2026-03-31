import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  submitApplication,
  getApplications,
  updateApplicationStatus,
  getMyApplication
} from '../controllers/agronomistController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Multer config
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const checkFileType = (file, cb) => {
  const filetypes = /jpg|jpeg|png|pdf/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Images and PDFs only!');
  }
};

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

router.post('/', protect, upload.single('proofDocument'), submitApplication);
router.get('/me', protect, getMyApplication);
router.get('/', protect, authorize('admin'), getApplications);
router.put('/:id', protect, authorize('admin'), updateApplicationStatus);

export default router;
