import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AddMembership from './pages/maintenance/AddMembership';
import UpdateMembership from './pages/maintenance/UpdateMembership';
import Reports from './pages/reports/Reports';
import Transactions from './pages/transactions/Transactions';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/" replace />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>}
        />
        <Route
          path="/maintenance/add-membership"
          element={<AdminRoute><Layout><AddMembership /></Layout></AdminRoute>}
        />
        <Route
          path="/maintenance/update-membership"
          element={<AdminRoute><Layout><UpdateMembership /></Layout></AdminRoute>}
        />
        <Route
          path="/reports"
          element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>}
        />
        <Route
          path="/transactions"
          element={<ProtectedRoute><Layout><Transactions /></Layout></ProtectedRoute>}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
