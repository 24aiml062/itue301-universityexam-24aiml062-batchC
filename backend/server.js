require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

// Register the reminder listener once at server startup.
require('./listeners/reminderListener');

const app = express();

app.use(cors());
app.use(express.json());

// Global request logger
app.use(requestLogger);

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// Health check
app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'MediSlot API is running.' }));

// 404 + global error handler (last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[SERVER] MediSlot backend listening on http://localhost:${PORT}`);
  });
});
