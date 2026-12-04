import mongoose from 'mongoose';

const PhotoSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
  },
  driveId: {
    type: String,
  },
  caption: { type: String, trim: true, maxlength: 120 },
  category: { type: String, enum: ['facility', 'lab-life'] },
  date: {
    type: Date,
    default: Date.now,
  }
});

const Photo = mongoose.model('Photo', PhotoSchema);
export default Photo;