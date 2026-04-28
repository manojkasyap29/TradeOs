
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './layout/MainLayout';
import { AdminLayout } from './layout/AdminLayout';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TradeDashboard from './pages/TradeDashboard';
import AgentDashboard from './pages/AgentDashboard';
import Shipments from './pages/Shipments';
import ShipmentDetails from './pages/ShipmentDetails';
import Users from './pages/Users';
import Products from './pages/Products';
import Ports from './pages/Ports';
import Countries from './pages/Countries';
import HSCodes from './pages/HSCodes';
import Tracking from './pages/Tracking';
import Documents from './pages/Documents';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Admin Protected Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout><AdminDashboard /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout><Users /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/countries" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout><Countries /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/ports" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout><Ports /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/products" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout><Products /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/hscodes" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminLayout><HSCodes /></AdminLayout>
          </ProtectedRoute>
        } />

        {/* Customer Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['Customer']}>
            <MainLayout><TradeDashboard /></MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/documents" element={
          <ProtectedRoute allowedRoles={['Customer', 'Admin', 'Customs Agent']}>
            <MainLayout><Documents /></MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/tracking" element={
          <ProtectedRoute allowedRoles={['Customer', 'Admin', 'Customs Agent']}>
            <MainLayout><Tracking /></MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Agent Protected Routes */}
        <Route path="/agent-dashboard" element={
          <ProtectedRoute allowedRoles={['Customs Agent']}>
            <MainLayout><AgentDashboard /></MainLayout>
          </ProtectedRoute>
        } />

        {/* Shared Shipment Routes */}
        <Route path="/shipments" element={
          <ProtectedRoute allowedRoles={['Admin', 'Customer', 'Customs Agent']}>
            <MainLayout><Shipments /></MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/shipments/:id" element={
          <ProtectedRoute allowedRoles={['Admin', 'Customer', 'Customs Agent']}>
            <MainLayout><ShipmentDetails /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
