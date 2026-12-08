import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Create your account</h2>
        <p className="muted">Register as a patient to book appointments</p>

        <label>Full name
          <input value={form.name} onChange={set('name')} required />
        </label>
        <label>Email
          <input type="email" value={form.email} onChange={set('email')} required />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={set('password')} minLength={6} required />
        </label>
        <label>Phone (10 digits)
          <input value={form.phone} onChange={set('phone')} pattern="\d{10}" title="Exactly 10 digits" required />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Registering…' : 'Register'}
        </button>

        <p className="muted">Already registered? <Link to="/">Log in</Link></p>
      </form>
    </div>
  );
}
