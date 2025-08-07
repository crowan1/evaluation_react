import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import conferenceService from '../services/conferenceService';
import { Calendar, MapPin, Clock, Users, ArrowLeft, Briefcase } from 'lucide-react';
import './ConferenceDetail.css';

const ConferenceDetail = () => {
    const { id } = useParams();
    const [conference, setConference] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchConference();
    }, [id]);

    const fetchConference = async () => {
        try {
            const data = await conferenceService.getById(id);
            setConference(data);
        } catch (err) {
            setError('Erreur lors du chargement de la conférence');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Chargement de la conférence...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    if (!conference) {
        return <div className="error">Conférence non trouvée</div>;
    }

    const theme = {
        primary: conference.design?.mainColor || '#007bff',
        secondary: conference.design?.secondColor || '#f8f9fa'
    };

    return (
        <div className="conference-detail" style={{ '--primary-color': theme.primary, '--secondary-color': theme.secondary }}>
            <Link to="/" className="back-link">
                <ArrowLeft size={20} />
                Retour à l'accueil
            </Link>

            <header className="conference-header" style={{ backgroundColor: theme.primary }}>
                <div className="header-content">
                    <h1>{conference.title}</h1>
                    <div className="conference-meta-header">
                        <div className="meta-item">
                            <Calendar size={18} />
                            <span>{new Date(conference.date).toLocaleDateString('fr-FR', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}</span>
                        </div>

                        {conference.duration && (
                            <div className="meta-item">
                                <Clock size={18} />
                                <span>{conference.duration}</span>
                            </div>
                        )}
                    </div>
                </div>

                {conference.img && (
                    <div className="header-image">
                        <img src={conference.img} alt={conference.title} />
                    </div>
                )}
            </header>

            <div className="conference-body">
                <section className="main-content">
                    <div className="description-section">
                        <h2>Description</h2>
                        <p>{conference.description}</p>
                    </div>

                    {conference.content && (
                        <div className="content-section">
                            <h2>Contenu détaillé</h2>
                            <div className="content-text">
                                {conference.content.split('\n').map((paragraph, index) => (
                                    <p key={index}>{paragraph}</p>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                <aside className="sidebar">
                    {conference.osMap && (
                        <div className="info-card">
                            <h3>
                                <MapPin size={20} />
                                Localisation
                            </h3>
                            <div className="location-info">
                                {conference.osMap.addressl1 && <p>{conference.osMap.addressl1}</p>}
                                {conference.osMap.addressl2 && <p>{conference.osMap.addressl2}</p>}
                                {conference.osMap.postalCode && conference.osMap.city && (
                                    <p>{conference.osMap.postalCode} {conference.osMap.city}</p>
                                )}
                            </div>
                        </div>
                    )}

                    {conference.speakers && conference.speakers.length > 0 && (
                        <div className="info-card">
                            <h3>
                                <Users size={20} />
                                Intervenants
                            </h3>
                            <div className="speakers-list">
                                {conference.speakers.map((speaker, index) => (
                                    <div key={index} className="speaker-item">
                                        <strong>{speaker.firstname} {speaker.lastname}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {conference.stakeholders && conference.stakeholders.length > 0 && (
                        <div className="info-card">
                            <h3>
                                <Briefcase size={20} />
                                Parties prenantes
                            </h3>
                            <div className="stakeholders-list">
                                {conference.stakeholders.map((stakeholder, index) => (
                                    <div key={index} className="stakeholder-item">
                                        {stakeholder.img && (
                                            <img
                                                src={stakeholder.img}
                                                alt={`${stakeholder.firstname} ${stakeholder.lastname}`}
                                                className="stakeholder-avatar"
                                            />
                                        )}
                                        <div className="stakeholder-info">
                                            <strong>{stakeholder.firstname} {stakeholder.lastname}</strong>
                                            {stakeholder.job && <p className="stakeholder-job">{stakeholder.job}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
};

export default ConferenceDetail;