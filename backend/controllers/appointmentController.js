const { Appointment, Doctor, User } = require('../models');
const { NEXT_STATUS, calculateFee, generateAppointmentNo } = require('../services/appointmentService');
const appointmentEvents = require('../events/appointmentEvents');
const { normalizeToUTC } = require('../middleware/validateAppointment');

// POST /api/v1/appointments — patient books an appointment.
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType = 'in-person', normalizedDate } = req.body;
    const patientId = req.user.id;

    // validateAppointment middleware already verified shapes; doctor existence checks follow.
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({ success: false, message: 'Doctor not found.' });
    }
    if (!doctor.isAvailable) {
      return res.status(400).json({ success: false, message: `${doctor.name} is currently unavailable for bookings.` });
    }

    // Slot clash check: same doctor, same date, same slot, not cancelled.
    const clash = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (clash) {
      return res.status(409).json({
        success: false,
        message: `This slot (${date} ${timeSlot}) is already booked with ${doctor.name}. Please choose another slot.`,
      });
    }

    // Fee is ALWAYS calculated on the server; client fees are ignored.
    const fee = calculateFee(doctor.consultationFee, visitType);

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    // Fire-and-forget reminder: the response never waits for it.
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      patientId,
      doctorId: doctor._id,
      doctorName: doctor.name,
      date,
      timeSlot,
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('doctorId', 'name specialization');

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: {
        id: populated._id,
        appointmentNo: populated.appointmentNo,
        doctorName: populated.doctorId.name,
        specialization: populated.doctorId.specialization,
        date: populated.date,
        timeSlot: populated.timeSlot,
        visitType: populated.visitType,
        fee: populated.fee,
        status: populated.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/appointments/my — the logged-in patient's appointments, newest first.
exports.myAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, timeSlot: 1 });

    const data = appointments.map((a) => ({
      appointmentNo: a.appointmentNo,
      doctorName: a.doctorId ? a.doctorId.name : 'Unknown doctor',
      specialization: a.doctorId ? a.doctorId.specialization : '',
      date: a.date,
      timeSlot: a.timeSlot,
      visitType: a.visitType,
      fee: a.fee,
      status: a.status,
      id: a._id,
    }));

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/appointments/:id/cancel — patient cancels their own booked appointment.
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointments.' });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Only booked appointments can be cancelled. This one is ${appointment.status}.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    // The freed slot is automatically bookable again (clash check excludes cancelled).

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      data: {
        id: appointment._id,
        appointmentNo: appointment.appointmentNo,
        status: appointment.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/appointments/:id/status — doctor advances status to the immediate next state only.
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Doctor ownership: the appointment must belong to the logged-in doctor's own record.
    const account = await User.findById(req.user.id).select('doctorId');
    if (!account || !account.doctorId || appointment.doctorId.toString() !== account.doctorId.toString()) {
      return res.status(403).json({ success: false, message: 'You can only manage appointments assigned to you.' });
    }

    const expected = NEXT_STATUS[appointment.status];
    if (!expected) {
      return res.status(400).json({ success: false, message: `No further transition from ${appointment.status}.` });
    }
    if (status !== expected) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition. From '${appointment.status}' the only allowed next status is '${expected}'.`,
      });
    }

    appointment.status = status;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: `Status updated to ${status}.`,
      data: { id: appointment._id, appointmentNo: appointment.appointmentNo, status: appointment.status },
    });
  } catch (err) {
    next(err);
  }
};
