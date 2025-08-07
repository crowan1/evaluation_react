import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, LogOut, Settings, Home } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isAdmin, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <Home size={24} />
                </Link>

                <div className="navbar-menu">
                    {isAuthenticated() ? (
                        <div className="navbar-user">
              <span className="welcome-text">
                <User size={18} />
                Bienvenue, {user.id}
              </span>

                            {isAdmin() && (
                                <div className="admin-links">
                                    <Link to="/admin/conferences" className="navbar-link">
                                        <Settings size={18} />
                                        Gérer Conférences
                                    </Link>
                                    <Link to="/admin/users" className="navbar-link">
                                        <User size={18} />
                                        Gérer Utilisateurs
                                    </Link>
                                </div>
                            )}

                            <button onClick={handleLogout} className="logout-btn">
                                <LogOut size={18} />
                                Déconnexion
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="login-link">
                            <User size={18} />
                            Connexion
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;