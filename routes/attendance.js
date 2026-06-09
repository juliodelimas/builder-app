const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Class = require('../models/Class');
const Student = require('../models/Student');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
  const classes = await Class.find().sort({ scheduledDate: -1 });
  res.render('attendance/index', { title: 'Attendance', classes });
});

router.get('/:classId', async (req, res) => {
  const cls = await Class.findById(req.params.classId);
  if (!cls) return res.redirect('/attendance');

  const students = await Student.find({ enrolledClasses: cls._id });
  const attendanceRecords = await Attendance.find({ class: cls._id });
  const attendanceMap = {};
  attendanceRecords.forEach(a => { attendanceMap[a.student.toString()] = a; });

  res.render('attendance/mark', { title: `Attendance – ${cls.title}`, cls, students, attendanceMap });
});

router.post('/:classId', async (req, res) => {
  const { classId } = req.params;
  const { attendance } = req.body;

  if (attendance) {
    for (const [studentId, data] of Object.entries(attendance)) {
      await Attendance.findOneAndUpdate(
        { class: classId, student: studentId },
        { status: data.status, notes: data.notes || '', markedBy: req.session.user.id },
        { upsert: true, new: true }
      );
    }
  }
  res.redirect('/attendance');
});

module.exports = router;
