const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

router.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.redirect('/login');
});

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/login', { error: null });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.render('auth/login', { error: 'Invalid email or password' });
    }
    req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.redirect('/dashboard');
  } catch (err) {
    res.render('auth/login', { error: 'Something went wrong. Try again.' });
  }
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/register', { error: null });
});

router.post('/register', async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    return res.render('auth/register', { error: 'Passwords do not match' });
  }
  try {
    const exists = await User.findOne({ email });
    if (exists) {
      return res.render('auth/register', { error: 'Email already in use' });
    }
    const user = await User.create({ name, email, password });
    req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    res.redirect('/dashboard');
  } catch (err) {
    res.render('auth/register', { error: 'Registration failed. Try again.' });
  }
});

router.get('/dashboard', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  const [students, classes, attendance, grades, upcoming] = await Promise.all([
    Student.countDocuments(),
    Class.countDocuments({ status: 'planned' }),
    Attendance.countDocuments(),
    Grade.countDocuments(),
    Class.find({ status: 'planned', scheduledDate: { $gte: new Date() } }).sort({ scheduledDate: 1 }).limit(5)
  ]);
  res.render('dashboard', {
    title: 'Dashboard',
    stats: { students, classes, attendance, grades },
    upcoming
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
