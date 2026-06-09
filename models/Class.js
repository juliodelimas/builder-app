const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  scheduledDate: { type: Date, required: true },
  duration: { type: Number, default: 60 }, // minutes
  location: { type: String, trim: true },
  status: { type: String, enum: ['planned', 'completed', 'cancelled'], default: 'planned' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Class', classSchema);
