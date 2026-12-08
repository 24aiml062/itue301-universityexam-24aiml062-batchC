import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

// DoctorPanel is lazy-loaded: its chunk downloads only when /doctor is opened.
const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));
const AdminConfirmationPage = lazy(() => import('./pages/AdminConfirmationPage'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main className="container">
          <Suspense fallback={<p className="muted center">Loading doctor tools…</p>}>
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/book"
                element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>}
              />
              <Route
                path="/my-appointments"
                element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>}
              />
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute allowRole="doctor">
                    <DoctorPanel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-confirmation"
                element={<ProtectedRoute><AdminConfirmationPage /></ProtectedRoute>}
              />
              <Route path="*" element={<p className="muted center">Page not found.</p>} />
            </Routes>
          </Suspense>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
