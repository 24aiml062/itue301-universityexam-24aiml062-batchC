// Business rules shared by appointment controllers.

// Allowed status progression: only the immediate next status.
const NEXT_STATUS = {
  'booked': 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

// Server-side fee calculation. Client-supplied fees are never trusted.
// in-person = consultationFee; video = consultationFee * 0.80, rounded to the nearest rupee.
const calculateFee = (consultationFee, visitType) => {
  return visitType === 'video'
    ? Math.round(consultationFee * 0.80)
    : Math.round(consultationFee);
};

// Appointment number: MS + timestamp + random digits.
const generateAppointmentNo = () => {
  return `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
};

module.exports = { NEXT_STATUS, calculateFee, generateAppointmentNo };
