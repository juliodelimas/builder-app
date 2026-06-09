const express = require('express');
const router = express.Router();
const Grade = require('../models/Grade');
const Class = require('../models/Class');
const Student = require('../models/Student');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
  const classes = await Class.find().sort({ scheduledDate: -1 });
  res.render('grades/index', { title: 'Grades', classes });
});

router.get('/:classId', async (req, res) => {
  const cls = await Class.findById(req.params.classId);
  if (!cls) return res.redirect('/grades');

  const students = await Student.find({ enrolledClasses: cls._id });
  const gradeRecords = await Grade.find({ class: cls._id });
  const gradeMap = {};
  gradeRecords.forEach(g => { gradeMap[g.student.toString()] = g; });

  res.render('grades/edit', { title: `Grades – ${cls.title}`, cls, students, gradeMap });
});

router.post('/:classId', async (req, res) => {
  const { classId } = req.params;
  const { grades } = req.body;

  if (grades) {
    for (const [studentId, data] of Object.entries(grades)) {
      if (data.score !== '' && data.score !== undefined) {
        await Grade.findOneAndUpdate(
          { class: classId, student: studentId },
          { score: Number(data.score), feedback: data.feedback || '', gradedBy: req.session.user.id },
          { upsert: true, new: true }
        );
      }
    }
  }
  res.redirect('/grades');
});

module.exports = router;
