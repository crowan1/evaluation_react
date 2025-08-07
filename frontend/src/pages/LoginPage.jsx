import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Lock, LogIn } from 'lucide-react';
import './LoginPage.css';

const LoginPage = () => {
    const [credentials, setCredentials] = useState({ id: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login, isAuthenticated } = useAuth();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/';

    if (isAuthenticated()) {
        return <Navigate to={from} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const result = await login(credentials);

        if (!result.success) {
            setError(result.error);
        }

        setLoading(false);
    };

    const handleChange = (e) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="login-header">
                        <LogIn size={48} className="login-icon" />
                        <h2>Connexion</h2>
                        <p>Connectez-vous pour accéder à l'application</p>
                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="id">
                            <User size={18} />
                            Identifiant
                        </label>
                        <input
                            type="text"
                            id="id"
                            name="id"
                            value={credentials.id}
                            onChange={handleChange}
                            required
                            placeholder="Entrez votre identifiant"
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">
                            <Lock size={18} />
                            Mot de passe
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={credentials.password}
                            onChange={handleChange}
                            required
                            placeholder="Entrez votre mot de passe"
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? 'Connexion...' : 'Se connecter'}
                    </button>

                    <div className="login-info">
                        <p><strong>Informations :</strong></p>
                        <p>Créez votre compte via l'API ou utilisez des comptes existants</p>
                        <p>
                            Exemple : <code>curl -X POST http://localhost:4555/signup -H &quot;Content-Type:
                            application/json&quot; -d
                            &#123;&quot;id&quot;: &quot;user2&quot;, &quot;password&quot;: &quot;user1234&quot;&#125;</code>
                        </p>
                        <p>Bien regarder dans le terminal si elle est bien écrite</p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;