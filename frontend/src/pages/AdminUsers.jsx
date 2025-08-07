// AdminUsers.jsx
import React, { useState, useEffect } from 'react';
import { getAllUsers, promoteUserToAdmin } from '../services/userService';
import { Users, UserCheck, Shield, User } from 'lucide-react';
import './AdminUsers.css';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await getAllUsers();
            setUsers(response.data);
        } catch (err) {
            setError('Erreur lors du chargement des utilisateurs');
        } finally {
            setLoading(false);
        }
    };

    const handlePromote = async (userId) => {
        if (window.confirm('Êtes-vous sûr de vouloir promouvoir cet utilisateur en administrateur ?')) {
            try {
                await promoteUserToAdmin(userId);
                await fetchUsers(); // Refresh user list
            } catch (err) {
                setError("Erreur lors de la promotion de l'utilisateur");
            }
        }
    };

    if (loading) return <div className="loading">Chargement des utilisateurs...</div>;

    return (
        <div className="admin-users">
            <header className="admin-header">
                <h1>
                    <Users size={24} />
                    Gestion des Utilisateurs
                </h1>
                <p>Consultez et gérez les utilisateurs de l'application</p>
            </header>

            {error && <div className="error-message">{error}</div>}

            <div className="users-stats">
                {/* Statistiques */}
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                    <tr>
                        <th>Identifiant</th>
                        <th>Type</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td>
                                <div className="user-info">
                                    <div className="user-avatar">
                                        {user.type === 'admin' ? <Shield size={20} /> : <User size={20} />}
                                    </div>
                                    <span className="user-id">{user.id}</span>
                                </div>
                            </td>
                            <td>
                                    <span className={`user-type ${user.type}`}>
                                        {user.type === 'admin' ? 'Administrateur' : 'Utilisateur'}
                                    </span>
                            </td>
                            <td>
                                <span className="user-status active">Actif</span>
                            </td>
                            <td>
                                {user.type === 'user' ? (
                                    <button onClick={() => handlePromote(user.id)} className="promote-btn">
                                        <UserCheck size={16} />
                                        Promouvoir
                                    </button>
                                ) : (
                                    <span className="admin-badge">
                                            <Shield size={16} />
                                            Admin
                                        </span>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {users.length === 0 && (
                <div className="no-users">
                    <Users size={48} />
                    <p>Aucun utilisateur trouvé</p>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
