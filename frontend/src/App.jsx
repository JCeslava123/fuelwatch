import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import MapDashboard from './pages/MapDashboard';
import StationDetail from './pages/StationDetail';
import ReportPrice from './pages/ReportPrice';
import CheapestGas from './pages/CheapestGas';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen bg-slate-950">
            <Navbar />
            <Routes>
              <Route path="/"         element={<MapDashboard />} />
              <Route path="/cheapest" element={<CheapestGas />} />
              <Route path="/station/:id" element={<StationDetail />} />
              <Route path="/login"    element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/report"   element={
                <ProtectedRoute><ReportPrice /></ProtectedRoute>
              } />
              <Route path="/admin"    element={
                <AdminRoute><AdminDashboard /></AdminRoute>
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
