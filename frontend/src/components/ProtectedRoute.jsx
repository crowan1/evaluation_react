import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    if (requireAdmin && !isAdmin()) {
        return (
            <div className="access-denied">
                <h2>Accès refusé</h2>
                <p>Vous n'avez pas les droits d'administrateur nécessaires pour accéder à cette page.</p>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;