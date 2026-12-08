// Custom EventEmitter class with a shared singleton instance.
const EventEmitter = require('events');

class AppointmentEventEmitter extends EventEmitter {
  constructor() {
    super();
    // Don't crash the server because of listener errors.
    this.on('error', (err) => {
      console.error('[EVENTS] Unhandled event error:', err.message);
    });
  }
}

// One shared instance for the whole application
const appointmentEvents = new AppointmentEventEmitter();

module.exports = appointmentEvents;
