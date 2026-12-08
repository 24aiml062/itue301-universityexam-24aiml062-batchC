import { useEffect, useState } from 'react';
import api from '../services/api';

// DoctorPanel — lazy-loaded via React.lazy() in App.jsx.
export default function DoctorPanel() {
  const [doctors, setDoctors] = useState([]);
  const [myDoctor, setMyDoctor] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/doctors');
        setDoctors(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load doctor data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // The doctor's own record is identified from localStorage user.doctorId
  const linkedId = JSON.parse(localStorage.getItem('user') || '{}').doctorId;
  useEffect(() => {
    if (doctors.length) setMyDoctor(doctors.find((d) => d._id === linkedId) || null);
  }, [doctors, linkedId]);

  const toggleAvailability = async () => {
    setError('');
    setMessage('');
    try {
      const res = await api.patch(`/doctors/${linkedId}`, { isAvailable: !myDoctor.isAvailable });
      setMyDoctor({ ...myDoctor, isAvailable: res.data.data.isAvailable });
      setMessage(`Availability set to ${res.data.data.isAvailable ? 'available' : 'unavailable'}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update availability.');
    }
  };

  const [statusInput, setStatusInput] = useState('');
  const [apptId, setApptId] = useState('');
  const advanceStatus = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.patch(`/appointments/${apptId}/status`, { status: statusInput });
      setMessage(`Appointment ${res.data.data.appointmentNo} is now ${res.data.data.status}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed.');
    }
  };

  if (loading) return <div className="page"><p className="muted">Loading doctor tools…</p></div>;

  return (
    <div className="page">
      <h2>Doctor Panel</h2>
      <p className="muted">Manage your availability and appointment progress</p>

      {error && <p className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}

      <div className="card form-card">
        <h3>Availability</h3>
        {myDoctor ? (
          <>
            <p><strong>{myDoctor.name}</strong> — {myDoctor.specialization}</p>
            <p>Current status: <strong>{myDoctor.isAvailable ? 'Available' : 'Unavailable'}</strong></p>
            <button className="btn-secondary" onClick={toggleAvailability}>
              Set {myDoctor.isAvailable ? 'Unavailable' : 'Available'}
            </button>
          </>
        ) : (
          <p className="muted">No linked doctor record found for this account.</p>
        )}
      </div>

      <div className="card form-card">
        <h3>Appointment status updates</h3>
        <p className="muted">Advance a consultation: booked → checked-in → in-consultation → completed</p>
        <form onSubmit={advanceStatus}>
          <label>Appointment ID
            <input value={apptId} onChange={(e) => setApptId(e.target.value)} required />
          </label>
          <label>New status (must be the next one in sequence)
            <select value={statusInput} onChange={(e) => setStatusInput(e.target.value)} required>
              <option value="">— select —</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
            </select>
          </label>
          <button className="btn-primary" type="submit">Update status</button>
        </form>
      </div>
    </div>
  );
}
