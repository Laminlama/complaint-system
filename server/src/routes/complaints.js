const express = require('express');
const multer = require('multer');
const path = require('path');

const Complaint = require('../models/Complaint');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads'),
  filename: (req, file, cb) => {
    const safeBase = path.basename(file.originalname).replace(/\s+/g, '_');
    cb(null, `${Date.now()}_${safeBase}`);
  },
});

const upload = multer({ storage });

// POST /api/complaints
// multipart/form-data: title, description, lat, lng, image(file)
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, lat, lng } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'title and description are required' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    const location = {
      lat: lat !== undefined && lat !== '' ? Number(lat) : undefined,
      lng: lng !== undefined && lng !== '' ? Number(lng) : undefined,
    };

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      imageUrl,
      location,
      createdBy: req.user.id,
      status: 'new',
    });

    return res.json({ success: true, complaint });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/complaints/my
router.get('/my', auth, async (req, res) => {
  const complaints = await Complaint.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
  return res.json({ complaints });
});

// GET /api/complaints (admin/department)
router.get('/', auth, requireRole('admin', 'department'), async (req, res) => {
  const complaints = await Complaint.find().sort({ createdAt: -1 });
  return res.json({ complaints });
});

// PATCH /api/complaints/:id/status (admin/department)
router.patch('/:id/status', auth, requireRole('admin', 'department'), async (req, res) => {
  const { status } = req.body;
  if (!['new', 'in_progress', 'resolved'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  return res.json({ complaint });
});

module.exports = router;

