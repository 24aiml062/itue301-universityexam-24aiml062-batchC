// Listens for 'appointment-booked' and simulates a two-second SMS reminder.
const appointmentEvents = require('../events/appointmentEvents');
const { Doctor } = require('../models');

// Attach the listener once at server startup.
appointmentEvents.on('appointment-booked', async (payload) => {
  const ts = () => new Date().toISOString();
  try {
    console.log(`[REMINDER] start ${ts()} appointment=${payload.appointmentNo}`);

    // Resolve doctor name (payload carries it, but keep the lookup resilient)
    let doctorName = payload.doctorName;
    if (!doctorName && payload.doctorId) {
      const doc = await Doctor.findById(payload.doctorId).select('name');
      doctorName = doc ? doc.name : 'your doctor';
    }

    // Simulated SMS delivery latency
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done  ${ts()} appointment=${payload.appointmentNo} ` +
      `patientId=${payload.patientId} doctor=${doctorName} ` +
      `date=${payload.date} slot=${payload.timeSlot}`
    );
  } catch (err) {
    console.error(`[REMINDER] failed for appointment=${payload.appointmentNo}: ${err.message}`);
  }
});

module.exports = appointmentEvents;
