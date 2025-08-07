import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ConferenceDetail from './pages/ConferenceDetail';
import LoginPage from './pages/LoginPage';
import AdminConferences from './pages/AdminConferences';
import AdminUsers from './pages/AdminUsers';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
      <AuthProvider>
        <Router>
          <div className="App">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/conference/:id" element={<ConferenceDetail />} />
                <Route path="/login" element={<LoginPage />} />
                <Route
                    path="/admin/conferences"
                    element={
                      <ProtectedRoute requireAdmin>
                        <AdminConferences />
                      </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/users"
                    element={
                      <ProtectedRoute requireAdmin>
                        <AdminUsers />
                      </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AuthProvider>
  );
}

export default App;