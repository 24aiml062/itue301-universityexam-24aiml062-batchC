// Minimal authentication confirmation for the Admin role. No dashboard, no extra functionality.
import { useAuth } from '../context/AuthContext';

export default function AdminConfirmationPage() {
  const { user } = useAuth();

  return (
    <div className="page admin-page">
      <div className="card form-card admin-confirmation">
        <h2>Authenticated</h2>
        <p>
          Admin authentication successful for <strong>{user?.email}</strong>.
        </p>
        <p className="muted">Admin accounts have no additional functionality in MediSlot.</p>
      </div>
    </div>
  );
}
