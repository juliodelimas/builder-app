const express = require('express');
const router = express.Router();
const Class = require('../models/Class');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
  const classes = await Class.find().populate('teacher').sort({ scheduledDate: -1 });
  res.render('classes/index', { title: 'Classes', classes });
});

router.get('/new', (req, res) => {
  res.render('classes/new', { title: 'Plan a Class', error: null });
});

router.post('/', async (req, res) => {
  const { title, subject, description, scheduledDate, duration, location } = req.body;
  try {
    await Class.create({ title, subject, description, scheduledDate, duration, location, teacher: req.session.user.id });
    res.redirect('/classes');
  } catch (err) {
    res.render('classes/new', { title: 'Plan a Class', error: 'Failed to create class' });
  }
});

router.get('/:id/edit', async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) return res.redirect('/classes');
  res.render('classes/edit', { title: 'Edit Class', cls, error: null });
});

router.put('/:id', async (req, res) => {
  const { title, subject, description, scheduledDate, duration, location, status } = req.body;
  try {
    await Class.findByIdAndUpdate(req.params.id, { title, subject, description, scheduledDate, duration, location, status });
    res.redirect('/classes');
  } catch (err) {
    const cls = await Class.findById(req.params.id);
    res.render('classes/edit', { title: 'Edit Class', cls, error: 'Failed to update class' });
  }
});

router.delete('/:id', async (req, res) => {
  await Class.findByIdAndDelete(req.params.id);
  res.redirect('/classes');
});

module.exports = router;
