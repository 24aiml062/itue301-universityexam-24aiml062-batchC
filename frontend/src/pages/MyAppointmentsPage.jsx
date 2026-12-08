import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTERS = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_FILTERS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitFilter, setVisitFilter] = useState('All');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/appointments/my');
        setAppointments(res.data.data);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [logout, navigate]);

  // Cancellation updates state from the API response — no full refetch.
  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;
    try {
      const res = await api.patch(`/appointments/${target.id}/cancel`);
      const updated = res.data.data;
      setAppointments((prev) =>
        prev.map((a) => (a.appointmentNo === updated.appointmentNo ? { ...a, status: updated.status } : a))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Cancellation failed. Please try again.');
    }
  };

  // Both filters combine on the already-fetched array — no extra API call.
  const filtered = appointments.filter((a) => {
    if (statusFilter !== 'All' && a.status !== statusFilter) return false;
    if (visitFilter !== 'All' && a.visitType !== visitFilter) return false;
    return true;
  });

  if (loading) return <div className="page"><p className="muted">Loading your appointments…</p></div>;

  return (
    <div className="page">
      <h2>My appointments</h2>

      <div className="filters">
        <label>Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_FILTERS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitFilter} onChange={(e) => setVisitFilter(e.target.value)}>
            {VISIT_FILTERS.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error-text">{error}</p>}

      {filtered.length === 0 ? (
        <p className="muted">No appointments match your filters.</p>
      ) : (
        <div className="card-grid">
          {filtered.map((a) => (
            <AppointmentCard key={a.appointmentNo} {...a} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </div>
  );
}
