import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">MediSlot</Link>
      <div className="nav-links">
        {role === 'patient' && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}
        {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
        {user ? (
          <button className="btn-secondary" onClick={handleLogout}>
            Logout ({user.name})
          </button>
        ) : (
          <Link to="/" className="btn-secondary">Login</Link>
        )}
      </div>
    </nav>
  );
}
