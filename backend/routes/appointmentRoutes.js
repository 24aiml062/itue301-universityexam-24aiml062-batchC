const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  myAppointments,
  cancelAppointment,
  updateStatus,
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { validateAppointment } = require('../middleware/validateAppointment');

// Patient books an appointment
router.post('/', authGuard, authorize('patient'), validateAppointment, bookAppointment);

// Patient views their own appointments
router.get('/my', authGuard, myAppointments);

// Patient cancels their own booked appointment
router.patch('/:id/cancel', authGuard, authorize('patient'), cancelAppointment);

// Doctor advances the appointment status
router.patch('/:id/status', authGuard, authorize('doctor'), updateStatus);

module.exports = router;
