/**
 * Secure database provisioning script.
 * Seeds three doctors, one doctor login account and one admin login account.
 * Credentials come from environment variables; passwords are bcrypt-hashed.
 *
 * Usage: npm run seed   (from the backend folder, with .env configured)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { User, Doctor, Appointment } = require('../models');
const connectDB = require('../config/db');

const run = async () => {
  await connectDB();

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const doctorEmail = process.env.DOCTOR_EMAIL;
  const doctorPassword = process.env.DOCTOR_PASSWORD;

  if (!adminEmail || !adminPassword || !doctorEmail || !doctorPassword) {
    console.error('[SEED] Missing ADMIN_EMAIL/ADMIN_PASSWORD or DOCTOR_EMAIL/DOCTOR_PASSWORD in .env');
    return process.exit(1);
  }

  console.log('[SEED] Clearing existing Users, Doctors and Appointments...');
  await Promise.all([User.deleteMany({}), Doctor.deleteMany({}), Appointment.deleteMany({})]);

  console.log('[SEED] Inserting doctors...');
  const doctors = await Doctor.insertMany([
    { name: 'Dr. Ananya Sharma', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Mehta', specialization: 'Cardiologist', consultationFee: 1200, isAvailable: true },
    { name: 'Dr. Kavita Rao', specialization: 'Dermatologist', consultationFee: 800, isAvailable: false }, // seeded unavailable
  ]);
  console.log(`[SEED] ${doctors.length} doctors inserted (one seeded as isAvailable: false).`);

  console.log('[SEED] Creating doctor login account linked to first doctor record...');
  const doctorHash = await bcrypt.hash(doctorPassword, 10);
  await User.create({
    name: doctors[0].name,
    email: doctorEmail,
    password: doctorHash,
    phone: '9000000001',
    role: 'doctor',
    doctorId: doctors[0]._id, // links the login account to its Doctor document
  });

  console.log('[SEED] Creating admin login account...');
  const adminHash = await bcrypt.hash(adminPassword, 10);
  await User.create({
    name: 'MediSlot Admin',
    email: adminEmail,
    password: adminHash,
    phone: '9000000000',
    role: 'admin',
  });

  console.log('[SEED] Done.');
  console.log('  Doctor login :', doctorEmail, '(linked to', doctors[0].name + ')');
  console.log('  Admin login  :', adminEmail);
  console.log('  Seeded doctors:');
  doctors.forEach((d) => console.log(`   - ${d.name} (${d.specialization}) fee ₹${d.consultationFee} available=${d.isAvailable}`));

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
