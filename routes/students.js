const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Class = require('../models/Class');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
  const students = await Student.find().populate('enrolledClasses').sort({ name: 1 });
  res.render('students/index', { title: 'Students', students });
});

router.get('/new', async (req, res) => {
  const classes = await Class.find({ status: 'planned' }).sort({ scheduledDate: 1 });
  res.render('students/new', { title: 'Add Student', classes, error: null });
});

router.post('/', async (req, res) => {
  const { name, email, studentId, phone, enrolledClasses } = req.body;
  try {
    await Student.create({
      name, email, studentId, phone,
      enrolledClasses: enrolledClasses ? (Array.isArray(enrolledClasses) ? enrolledClasses : [enrolledClasses]) : [],
      createdBy: req.session.user.id
    });
    res.redirect('/students');
  } catch (err) {
    const classes = await Class.find({ status: 'planned' }).sort({ scheduledDate: 1 });
    const error = err.code === 11000 ? 'Email or Student ID already exists' : 'Failed to create student';
    res.render('students/new', { title: 'Add Student', classes, error });
  }
});

router.get('/:id/edit', async (req, res) => {
  const student = await Student.findById(req.params.id);
  const classes = await Class.find().sort({ scheduledDate: 1 });
  if (!student) return res.redirect('/students');
  res.render('students/edit', { title: 'Edit Student', student, classes, error: null });
});

router.put('/:id', async (req, res) => {
  const { name, email, studentId, phone, enrolledClasses } = req.body;
  try {
    await Student.findByIdAndUpdate(req.params.id, {
      name, email, studentId, phone,
      enrolledClasses: enrolledClasses ? (Array.isArray(enrolledClasses) ? enrolledClasses : [enrolledClasses]) : []
    });
    res.redirect('/students');
  } catch (err) {
    const student = await Student.findById(req.params.id);
    const classes = await Class.find().sort({ scheduledDate: 1 });
    res.render('students/edit', { title: 'Edit Student', student, classes, error: 'Failed to update student' });
  }
});

router.delete('/:id', async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.redirect('/students');
});

module.exports = router;
