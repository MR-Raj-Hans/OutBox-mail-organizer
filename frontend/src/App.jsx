import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AppLayout from './layouts/AppLayout';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import EmailListPage from './pages/EmailListPage';
import ComposePage from './pages/ComposePage';
import EmailDetailPage from './pages/EmailDetailPage';
import { LoadingState } from './components/PageState';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading"><LoadingState label="Opening your workspace…" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return <Routes><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /><Route element={<Protected><AppLayout /></Protected>}><Route path="/" element={<DashboardPage />} /><Route path="/scheduled" element={<EmailListPage type="scheduled" />} /><Route path="/sent" element={<EmailListPage type="sent" />} /><Route path="/failed" element={<EmailListPage type="failed" />} /><Route path="/compose" element={<ComposePage />} /><Route path="/emails/:id" element={<EmailDetailPage />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
}

export default function App() {
  return <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><AuthProvider><ToastProvider><AppRoutes /></ToastProvider></AuthProvider></BrowserRouter>;
}
