const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required.'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: [true, 'Password is required.'], select: false },
    phone: {
      type: String,
      required: [true, 'Phone is required.'],
      match: [/^\d{10}$/, 'Phone must be exactly 10 digits.'],
    },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient',
    },
    // Links a Doctor login account to its Doctor collection record.
    // Never populated for patients or admins.
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
