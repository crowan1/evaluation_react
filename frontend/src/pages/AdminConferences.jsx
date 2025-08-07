import React, { useState, useEffect } from 'react';
import conferenceService from '../services/conferenceService';
import api from '../services/api';
import { Plus, Edit, Trash2, Save, X, UserPlus, UserX } from 'lucide-react';
import './AdminConferences.css';

const AdminConferences = () => {
    const [conferences, setConferences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState(getEmptyForm());
    const [newInvitedUser, setNewInvitedUser] = useState('');
    const [availableUsers, setAvailableUsers] = useState([]);

    function getEmptyForm() {
        return {
            id: '',
            title: '',
            date: '',
            description: '',
            img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvrAN4UzUgV0QvQIE9bKX0QdrdUioABkGcww&s', // image par defaut
            content: '',
            duration: '',
            osMap: {
                addressl1: '',
                addressl2: '',
                postalCode: '',
                city: '',
                coordinates: []
            },
            speakers: [],
            stakeholders: [],
            design: {
                mainColor: '#007bff',
                secondColor: '#f8f9fa'
            },
            invitedUsers: []
        };
    }

    useEffect(() => {
        fetchConferences();
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setAvailableUsers(response.data);
        } catch (err) {
            console.error('Erreur lors du chargement des utilisateurs:', err);
        }
    };

    const fetchConferences = async () => {
        try {
            const data = await conferenceService.getAll();
            setConferences(data);
        } catch (err) {
            setError('Erreur lors du chargement des conférences');
        } finally {
            setLoading(false);
        }
    };

    const handleAddInvitedUser = (userIdParam = null) => {
        const userId = userIdParam || newInvitedUser.trim();
        if (userId === '') return;

        const userExists = availableUsers.find(user => user.id === userId);

        if (!userExists) {
            setError('Utilisateur non trouvé');
            return;
        }

        const alreadyInvited = (formData.invitedUsers || []).find(user => user.id === userId);
        if (alreadyInvited) {
            setError('Utilisateur déjà invité');
            return;
        }

        setFormData(prev => ({
            ...prev,
            invitedUsers: [...(prev.invitedUsers || []), { id: userId, type: userExists.type }]
        }));

        if (!userIdParam) {
            setNewInvitedUser('');
        }
        setError('');
    };

    const handleRemoveInvitedUser = (userId) => {
        setFormData(prev => ({
            ...prev,
            invitedUsers: (prev.invitedUsers || []).filter(user => user.id !== userId)
        }));
    };

    const handleAdd = async () => {
        try {
            if (!formData.title || !formData.date || !formData.description || !formData.content) {
                setError('Veuillez remplir tous les champs obligatoires (Titre, Date, Description, Contenu)');
                return;
            }
            //genere id automatique
            const generateId = () => {
                return 'conf_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
            };

            const dataToSend = {
                ...formData,
                id: formData.id || generateId(),
                design: {
                    mainColor: formData.design?.mainColor || '#007bff',
                    secondColor: formData.design?.secondColor || '#f8f9fa'
                }
            };

            await conferenceService.create(dataToSend);
            await fetchConferences();
            setShowAddForm(false);
            setFormData(getEmptyForm());
            setError('');
        } catch (err) {
            const errorMessage = err.response?.data?.err?.message ||
                err.response?.data?.message ||
                err.message;
            setError('Erreur lors de l\'ajout de la conférence: ' + errorMessage);
        }
    };

    const handleEdit = async (id) => {
        try {
            if (!formData.title || !formData.date || !formData.description || !formData.content) {
                setError('Veuillez remplir tous les champs obligatoires (Titre, Date, Description, Contenu)');
                return;
            }

            const dataToSend = {
                ...formData,
                design: {
                    mainColor: formData.design?.mainColor || '#007bff',
                    secondColor: formData.design?.secondColor || '#f8f9fa'
                }
            };

            await conferenceService.update(id, dataToSend);
            await fetchConferences();
            setEditingId(null);
            setFormData(getEmptyForm());
            setError('');
        } catch (err) {
            const errorMessage = err.response?.data?.err?.message ||
                err.response?.data?.message ||
                err.message;
            setError('Erreur lors de la modification de la conférence: ' + errorMessage);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette conférence ?')) {
            try {
                await conferenceService.delete(id);
                await fetchConferences();
            } catch (err) {
                setError('Erreur lors de la suppression de la conférence');
            }
        }
    };

    const startEdit = (conference) => {
        setEditingId(conference.id);
        const conferenceWithFormattedDate = {
            ...conference,
            date: conference.date ? new Date(conference.date).toISOString().split('T')[0] : '',
            invitedUsers: conference.invitedUsers || []
        };
        setFormData(conferenceWithFormattedDate);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData(getEmptyForm());
    };

    const startAdd = () => {
        setShowAddForm(true);
        setFormData(getEmptyForm());
    };

    const cancelAdd = () => {
        setShowAddForm(false);
        setFormData(getEmptyForm());
    };

    const handleInputChange = (e, field) => {
        const value = e.target.value;
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    if (loading) {
        return <div className="loading">Chargement des conférences...</div>;
    }

    return (
        <div className="admin-conferences">
            <header className="admin-header">
                <h1>Gestion des Conférences</h1>
                <button onClick={startAdd} className="add-btn">
                    <Plus size={18} />
                    Ajouter une conférence
                </button>
            </header>

            {error && <div className="error-message">{error}</div>}

            {showAddForm && (
                <div className="conference-form">
                    <h3>Nouvelle Conférence</h3>
                    <ConferenceForm
                        formData={formData}
                        onInputChange={handleInputChange}
                        onSave={handleAdd}
                        onCancel={cancelAdd}
                        newInvitedUser={newInvitedUser}
                        setNewInvitedUser={setNewInvitedUser}
                        onAddInvitedUser={handleAddInvitedUser}
                        onRemoveInvitedUser={handleRemoveInvitedUser}
                        availableUsers={availableUsers}
                    />
                </div>
            )}

            <div className="conferences-list">
                {conferences.map((conference) => (
                    <div key={conference.id} className="conference-item">
                        {editingId === conference.id ? (
                            <ConferenceForm
                                formData={formData}
                                onInputChange={handleInputChange}
                                onSave={() => handleEdit(conference.id)}
                                onCancel={cancelEdit}
                                newInvitedUser={newInvitedUser}
                                setNewInvitedUser={setNewInvitedUser}
                                onAddInvitedUser={handleAddInvitedUser}
                                onRemoveInvitedUser={handleRemoveInvitedUser}
                                availableUsers={availableUsers}
                                isEditing
                            />
                        ) : (
                            <ConferenceDisplay
                                conference={conference}
                                onEdit={() => startEdit(conference)}
                                onDelete={() => handleDelete(conference.id)}
                            />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const ConferenceForm = ({
                            formData,
                            onInputChange,
                            onSave,
                            onCancel,
                            newInvitedUser,
                            setNewInvitedUser,
                            onAddInvitedUser,
                            onRemoveInvitedUser,
                            availableUsers = [],
                            isEditing = false
                        }) => (
    <div className="form-container">
        <div className="form-row">
            <div className="form-group">
                <label>Titre *</label>
                <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => onInputChange(e, 'title')}
                    required
                />
            </div>
        </div>

        <div className="form-row">
            <div className="form-group">
                <label>Date *</label>
                <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => onInputChange(e, 'date')}
                    required
                />
            </div>
            <div className="form-group">
                <label>Durée</label>
                <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => onInputChange(e, 'duration')}
                    placeholder="ex: 2h30"
                />
            </div>
        </div>

        <div className="form-group">
            <label>Description *</label>
            <textarea
                value={formData.description}
                onChange={(e) => onInputChange(e, 'description')}
                required
                rows="3"
            />
        </div>

        <div className="form-group">
            <label>Contenu *</label>
            <textarea
                value={formData.content}
                onChange={(e) => onInputChange(e, 'content')}
                required
                rows="5"
            />
        </div>

        <div className="form-group">
            <label>Image URL</label>
            <input
                type="url"
                value={formData.img}
                onChange={(e) => onInputChange(e, 'img')}
                placeholder="https://example.com/image.jpg"
            />
        </div>

        <h4>Localisation</h4>
        <div className="form-row">
            <div className="form-group">
                <label>Adresse ligne 1</label>
                <input
                    type="text"
                    value={formData.osMap.addressl1}
                    onChange={(e) => onInputChange(e, 'osMap.addressl1')}
                />
            </div>
            <div className="form-group">
                <label>Adresse ligne 2</label>
                <input
                    type="text"
                    value={formData.osMap.addressl2}
                    onChange={(e) => onInputChange(e, 'osMap.addressl2')}
                />
            </div>
        </div>

        <div className="form-row">
            <div className="form-group">
                <label>Code postal</label>
                <input
                    type="text"
                    value={formData.osMap.postalCode}
                    onChange={(e) => onInputChange(e, 'osMap.postalCode')}
                />
            </div>
            <div className="form-group">
                <label>Ville</label>
                <input
                    type="text"
                    value={formData.osMap.city}
                    onChange={(e) => onInputChange(e, 'osMap.city')}
                />
            </div>
        </div>

        <h4>Utilisateurs Invités</h4>
        <div className="invited-users-section">
            <div className="available-users-info">
                <p><strong>Utilisateurs disponibles :</strong>
                    {availableUsers.length > 0 ? (
                        availableUsers.map(user => {
                            const isAlreadyInvited = formData.invitedUsers.find(invited => invited.id === user.id);
                            return (
                                <span
                                    key={user.id}
                                    className={`available-user-badge ${user.type} ${isAlreadyInvited ? 'disabled' : 'clickable'}`}
                                    onClick={() => !isAlreadyInvited && onAddInvitedUser(user.id)}
                                    title={isAlreadyInvited ? 'Déjà invité' : 'Cliquer pour inviter'}
                                >
                  {user.id} ({user.type}) {isAlreadyInvited && '✓'}
                </span>
                            );
                        })
                    ) : (
                        <span className="no-users-text">Aucun utilisateur trouvé</span>
                    )}
                </p>
            </div>

            <div className="add-user-form">
                <input
                    type="text"
                    value={newInvitedUser}
                    onChange={(e) => setNewInvitedUser(e.target.value)}
                    placeholder="Tapez l'ID de l'utilisateur à inviter..."
                    className="user-input"
                    onKeyPress={(e) => e.key === 'Enter' && onAddInvitedUser()}
                />
                <button
                    type="button"
                    onClick={onAddInvitedUser}
                    className="add-user-btn"
                    disabled={!newInvitedUser.trim()}
                >
                    <UserPlus size={16} />
                    Inviter
                </button>
            </div>

            {formData.invitedUsers && formData.invitedUsers.length > 0 && (
                <div className="invited-users-list">
                    {formData.invitedUsers.map((user, index) => (
                        <div key={index} className="invited-user-item">
              <span className="user-info">
                <strong>{user.id}</strong>
                <span className={`user-badge ${user.type}`}>
                  {user.type === 'admin' ? 'Admin' : 'User'}
                </span>
              </span>
                            <button
                                type="button"
                                onClick={() => onRemoveInvitedUser(user.id)}
                                className="remove-user-btn"
                            >
                                <UserX size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>

        <div className="form-actions">
            <button onClick={onSave} className="save-btn">
                <Save size={18} />
                Sauvegarder
            </button>
            <button onClick={onCancel} className="cancel-btn">
                <X size={18} />
                Annuler
            </button>
        </div>
    </div>
);

const ConferenceDisplay = ({ conference, onEdit, onDelete }) => (
    <div className="conference-display">
        <div className="conference-info">
            <h3 style={{ color: conference.design?.mainColor || '#007bff' }}>
                {conference.title}
            </h3>
            <p><strong>ID:</strong> {conference.id}</p>
            <p><strong>Date:</strong> {new Date(conference.date).toLocaleDateString('fr-FR')}</p>
            <p><strong>Description:</strong> {conference.description}</p>
            {conference.osMap?.city && (
                <p><strong>Lieu:</strong> {conference.osMap.city}</p>
            )}
            {conference.invitedUsers && conference.invitedUsers.length > 0 && (
                <p><strong>Utilisateurs invités:</strong> {conference.invitedUsers.length}</p>
            )}
        </div>
        <div className="conference-actions">
            <button onClick={onEdit} className="edit-btn">
                <Edit size={18} />
                Modifier
            </button>
            <button onClick={onDelete} className="delete-btn">
                <Trash2 size={18} />
                Supprimer
            </button>
        </div>
    </div>
);

export default AdminConferences;