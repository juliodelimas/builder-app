const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  score: { type: Number, min: 0, max: 100, required: true },
  maxScore: { type: Number, default: 100 },
  feedback: { type: String, trim: true },
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

gradeSchema.index({ class: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Grade', gradeSchema);
