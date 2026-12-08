const { Doctor, User } = require('../models');
const { getDoctors, setDoctors, invalidateDoctors } = require('../services/doctorCache');

// GET /api/v1/doctors — public, cached with node-cache (TTL 60s, key doctors:all)
exports.listDoctors = async (req, res, next) => {
  try {
    const cached = getDoctors();
    if (cached) {
      return res.status(200).set('X-Cache', 'HIT').json({
        success: true,
        count: cached.length,
        data: cached,
      });
    }

    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable');

    setDoctors(doctors.map(d => d.toObject()));

    return res.status(200).set('X-Cache', 'MISS').json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/doctors/:id — doctor toggles their own availability.
exports.updateAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable must be true or false.' });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Ownership: load the logged-in user's linked Doctor record
    const account = await User.findById(req.user.id).select('doctorId role');
    if (!account || !account.doctorId || account.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own doctor profile.' });
    }

    doctor.isAvailable = isAvailable;
    await doctor.save();

    // Invalidate cache so the next GET reflects the change
    invalidateDoctors();

    return res.status(200).json({
      success: true,
      message: `Availability updated to ${isAvailable ? 'available' : 'unavailable'}.`,
      data: { id: doctor._id, name: doctor.name, isAvailable: doctor.isAvailable },
    });
  } catch (err) {
    next(err);
  }
};
