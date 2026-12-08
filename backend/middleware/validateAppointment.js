// Validates booking input BEFORE any database call.
const mongoose = require('mongoose');

const ALLOWED_SLOTS = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30',
];
const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

// Normalizes a date to midnight UTC so same-day bookings compare consistently.
const normalizeToUTC = (value) => {
  const d = new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const validateAppointment = (req, res, next) => {
  const errors = [];
  const { doctorId, date, timeSlot, visitType } = req.body;

  // doctorId: valid MongoDB ObjectId
  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    errors.push('A valid doctorId is required.');
  }

  // date: valid and not in the past (compare against today's UTC midnight)
  if (!date || isNaN(new Date(date).getTime())) {
    errors.push('A valid appointment date is required.');
  } else {
    const day = normalizeToUTC(date);
    const today = normalizeToUTC(new Date());
    if (day < today) {
      errors.push('Appointment date cannot be in the past.');
    }
  }

  // timeSlot: one of the eight allowed slots
  if (!ALLOWED_SLOTS.includes(timeSlot)) {
    errors.push(`timeSlot must be one of: ${ALLOWED_SLOTS.join(', ')}.`);
  }

  // visitType: in-person or video
  if (visitType && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    errors.push('visitType must be either in-person or video.');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }

  // Attach normalized values for downstream handlers
  req.body.normalizedDate = normalizeToUTC(date);
  next();
};

module.exports = { validateAppointment, ALLOWED_SLOTS, ALLOWED_VISIT_TYPES, normalizeToUTC };
