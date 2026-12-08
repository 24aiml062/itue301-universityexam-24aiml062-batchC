// Presentational card for one appointment. Never calls APIs itself.

const STATUS_COLORS = {
  booked: '#2563eb',        // blue
  'checked-in': '#0d9488',  // teal
  'in-consultation': '#ea580c', // orange
  completed: '#16a34a',     // green
  cancelled: '#6b7280',     // grey
};

const formatDate = (iso) => {
  const d = new Date(iso);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <div className="card appointment-card">
      <div className="card-header">
        <div>
          <h3>{doctorName}</h3>
          <p className="muted">{specialization}</p>
        </div>
        <span
          className="pill"
          style={{ backgroundColor: STATUS_COLORS[status] || '#6b7280' }}
        >
          {status}
        </span>
      </div>

      <div className="card-body">
        <p><strong>No:</strong> {appointmentNo}</p>
        <p><strong>Date:</strong> {formatDate(date)} &nbsp; <strong>Slot:</strong> {timeSlot}</p>
        <p>
          <strong>Visit:</strong> {visitType === 'video' ? 'VIDEO' : 'In-person'}
          {visitType === 'video' && <span className="video-badge">VIDEO</span>}
        </p>
        <p><strong>Fee:</strong> ₹{fee}</p>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button className="btn-danger" onClick={() => onCancel(appointmentNo)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
