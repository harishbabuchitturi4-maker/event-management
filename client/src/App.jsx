import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded pages for faster initial load & clean bundle splitting
const HomePage = lazy(() => import('./pages/HomePage'));
const ExploreEventsPage = lazy(() => import('./pages/ExploreEventsPage'));
const EventDetailsPage = lazy(() => import('./pages/EventDetailsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const UserDashboardPage = lazy(() => import('./pages/UserDashboardPage'));
const EventFormPage = lazy(() => import('./pages/EventFormPage'));
const OrganizerDashboardPage = lazy(() => import('./pages/OrganizerDashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const ROUTE_TITLES = {
  '/': 'EVENTIFY — Discover Events. Create Memories.',
  '/events': 'Explore Events | EVENTIFY',
  '/events/create': 'Create Event | EVENTIFY',
  '/login': 'Sign In | EVENTIFY',
  '/register': 'Create Account | EVENTIFY',
  '/forgot-password': 'Reset Password | EVENTIFY',
  '/contact': 'Contact & Support | EVENTIFY',
  '/profile': 'Profile Settings | EVENTIFY',
  '/dashboard': 'My Bookings | EVENTIFY',
  '/organizer/dashboard': 'Organizer Studio | EVENTIFY',
  '/admin/dashboard': 'Admin Control Console | EVENTIFY',
};

function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title = ROUTE_TITLES[pathname] || 'EVENTIFY — Event Management Platform';
  }, [pathname]);

  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 rounded-full border-4 border-brand-200 border-t-brand-600 animate-spin" />
        <p className="text-xs font-medium text-slate-500">Loading view...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <RouteEffects />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Shared page layout (Navbar + Main Content + Footer) */}
              <Route element={<MainLayout />}>
                {/* Public discovery & event detail pages */}
                <Route path="/" element={<HomePage />} />
                <Route path="/events" element={<ExploreEventsPage />} />

                {/* Organizer & Admin event creation/editing */}
                <Route
                  path="/events/create"
                  element={
                    <ProtectedRoute roles={['organizer', 'admin']}>
                      <EventFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/events/:id/edit"
                  element={
                    <ProtectedRoute roles={['organizer', 'admin']}>
                      <EventFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/events/:id" element={<EventDetailsPage />} />

                {/* Authentication & support pages */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Authenticated user routes */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <UserDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Role-restricted dashboards */}
                <Route
                  path="/organizer/dashboard"
                  element={
                    <ProtectedRoute roles={['organizer', 'admin']}>
                      <OrganizerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback 404 page */}
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
