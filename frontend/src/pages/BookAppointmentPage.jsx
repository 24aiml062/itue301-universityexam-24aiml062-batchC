import { useEffect, useState } from 'react';
import api from '../services/api';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = [
  { value: 'in-person', label: 'In-person (100% of fee)' },
  { value: 'video', label: 'Video (80% of fee)' },
];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/doctors');
        setDoctors(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load doctors. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const selectedDoctor = doctors.find((d) => d._id === doctorId);

  // Payable fee is DERIVED during render — never stored in separate state.
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : Math.round(selectedDoctor.consultationFee)
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);
    setBooking(true);
    try {
      const res = await api.post('/appointments', { doctorId, date, timeSlot, visitType });
      setConfirmation(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading doctors…</p></div>;

  return (
    <div className="page">
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Book an appointment</h2>

        {error && <p className="error-text">{error}</p>}

        <label>Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">— select a doctor —</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                {d.name} — {d.specialization} (₹{d.consultationFee}){d.isAvailable ? '' : ' — unavailable'}
              </option>
            ))}
          </select>
        </label>

        <label>Date
          <input
            type="date"
            value={date}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <label>Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>

        <label>Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            {VISIT_TYPES.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
          </select>
        </label>

        <p className="fee-display">Payable fee: ₹{payableFee !== null ? payableFee : '___'}</p>

        <button className="btn-primary" type="submit" disabled={booking || !doctorId || !date}>
          {booking ? 'Booking…' : 'Book appointment'}
        </button>

        {confirmation && (
          <div className="success-box">
            <h3>Appointment confirmed</h3>
            <p>Your appointment number is <strong>{confirmation.appointmentNo}</strong></p>
            <p>{confirmation.doctorName} — {confirmation.timeSlot} on {new Date(confirmation.date).toLocaleDateString()}</p>
            <p>Fee paid: ₹{confirmation.fee}</p>
          </div>
        )}
      </form>
    </div>
  );
}
