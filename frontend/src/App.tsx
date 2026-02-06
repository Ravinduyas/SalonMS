import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SalonProfilePage from './pages/client/SalonProfilePage';
import BookAppointmentPage from './pages/client/BookAppointmentPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ServicesManagementPage from './pages/admin/ServicesManagementPage';
import AppointmentsCalendarPage from './pages/admin/AppointmentsCalendarPage';
import WorkingHoursPage from './pages/admin/WorkingHoursPage';
import PaymentHistoryPage from './pages/admin/PaymentHistoryPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Auth Routes - No Layout */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Client Routes - Public with Layout */}
            <Route element={<Layout><Outlet /></Layout>}>
              <Route path="/salon" element={<SalonProfilePage />} />
              <Route path="/book" element={<BookAppointmentPage />} />

              {/* Admin Routes - Protected with Layout */}
              <Route element={<ProtectedRoute requiredRole="OWNER"><Outlet /></ProtectedRoute>}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/services" element={<ServicesManagementPage />} />
                <Route path="/admin/appointments" element={<AppointmentsCalendarPage />} />
                <Route path="/admin/hours" element={<WorkingHoursPage />} />
                <Route path="/admin/payments" element={<PaymentHistoryPage />} />
              </Route>
            </Route>

            {/* Root Redirects */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

// Helper to redirect root based on role
function RootRedirect() {
  return <RoleBasedRedirect />;
}

function RoleBasedRedirect() {
  const { isOwner } = useAuth();
  return <Navigate to={isOwner ? "/admin/dashboard" : "/salon"} replace />;
}

export default App;
