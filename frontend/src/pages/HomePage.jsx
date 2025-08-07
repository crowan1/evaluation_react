import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import conferenceService from '../services/conferenceService';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';
import './HomePage.css';

const HomePage = () => {
    const [conferences, setConferences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchConferences();
    }, []);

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

    if (loading) {
        return <div className="loading">Chargement des conférences...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    return (
        <div className="home-page">
            <header className="page-header">
                <h1>Conférences Disponibles</h1>
                <p>Découvrez nos conférences et événements</p>
            </header>

            <div className="conferences-grid">
                {conferences.map((conference) => (
                    <div
                        key={conference.id}
                        className="conference-card"
                        style={{
                            borderLeft: `4px solid ${conference.design?.mainColor || '#007bff'}`
                        }}
                    >
                        {conference.img && (
                            <div className="conference-image">
                                <img src={conference.img} alt={conference.title} />
                            </div>
                        )}

                        <div className="conference-content">
                            <h3 className="conference-title">{conference.title}</h3>

                            <div className="conference-meta">
                                <div className="meta-item">
                                    <Calendar size={16} />
                                    <span>{new Date(conference.date).toLocaleDateString('fr-FR')}</span>
                                </div>

                                {conference.duration && (
                                    <div className="meta-item">
                                        <Clock size={16} />
                                        <span>{conference.duration}</span>
                                    </div>
                                )}

                                {conference.osMap?.city && (
                                    <div className="meta-item">
                                        <MapPin size={16} />
                                        <span>{conference.osMap.city}</span>
                                    </div>
                                )}

                                {conference.speakers?.length > 0 && (
                                    <div className="meta-item">
                                        <Users size={16} />
                                        <span>{conference.speakers.length} intervenant(s)</span>
                                    </div>
                                )}
                            </div>

                            <p className="conference-description">
                                {conference.description.length > 150
                                    ? `${conference.description.substring(0, 150)}...`
                                    : conference.description
                                }
                            </p>

                            <Link
                                to={`/conference/${conference.id}`}
                                className="view-details-btn"
                                style={{
                                    backgroundColor: conference.design?.mainColor || '#007bff'
                                }}
                            >
                                Voir les détails
                            </Link>
                        </div>
                    </div>
                ))}
            </div>

            {conferences.length === 0 && (
                <div className="no-conferences">
                    <p>Aucune conférence disponible pour le moment.</p>
                </div>
            )}
        </div>
    );
};

export default HomePage;