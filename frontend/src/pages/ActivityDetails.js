// =====================================================
// ACTIVITY DETAILS PAGE
// =====================================================

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { activityAPI } from '../services/api';
import '../styles/App.css';

const ActivityDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [activity, setActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch activity details
    const fetchActivity = async () => {
        try {
            setLoading(true);
            const response = await activityAPI.getById(id);
            if (response.data.success) {
                setActivity(response.data.data.activity);
            }
        } catch (err) {
            setError('Failed to load activity details');
            console.error('Error fetching activity:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivity();
    }, [id]);

    // Calculate participant achievement percentage
    const getParticipantPercentage = () => {
        if (!activity || !activity.planned_participants || activity.planned_participants === 0) return 0;
        return ((activity.actual_participants / activity.planned_participants) * 100).toFixed(1);
    };

    // Calculate budget percentage
    const getBudgetPercentage = () => {
        if (!activity || !activity.planned_budget || activity.planned_budget === 0) return 0;
        return ((activity.actual_budget / activity.planned_budget) * 100).toFixed(1);
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Get status badge class
    const getStatusBadgeClass = (status) => {
        const statusClasses = {
            'Draft': 'badge-draft',
            'Planned': 'badge-info',
            'In Progress': 'badge-warning',
            'Completed': 'badge-success',
            'Cancelled': 'badge-danger',
            'Pending Approval': 'badge-pending',
            'Approved': 'badge-success',
            'Rejected': 'badge-danger'
        };
        return statusClasses[status] || 'badge-secondary';
    };

    // Get priority badge class
    const getPriorityBadgeClass = (priority) => {
        const priorityClasses = {
            'Low': 'badge-info',
            'Medium': 'badge-warning',
            'High': 'badge-danger',
            'Critical': 'badge-critical'
        };
        return priorityClasses[priority] || 'badge-secondary';
    };

    if (loading) {
        return (
            <div className="app-container">
                <Sidebar />
                <div className="main-content">
                    <Header />
                    <div className="content-area">
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <div className="spinner"></div>
                            <p>Loading activity details...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !activity) {
        return (
            <div className="app-container">
                <Sidebar />
                <div className="main-content">
                    <Header />
                    <div className="content-area">
                        <div className="alert alert-danger">
                            {error || 'Activity not found'}
                        </div>
                        <button className="btn btn-secondary" onClick={() => navigate('/activities')}>
                            ← Back to Activities
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <Sidebar />
            <div className="main-content">
                <Header />
                <div className="content-area">
                    {/* Page Header */}
                    <div className="page-header">
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                                <h1>{activity.activity_title}</h1>
                                <span className={`badge ${getStatusBadgeClass(activity.status)}`}
                                      style={{ fontSize: '14px', padding: '6px 12px' }}>
                                    {activity.status}
                                </span>
                                <span className={`badge ${getPriorityBadgeClass(activity.priority)}`}
                                      style={{ fontSize: '14px', padding: '6px 12px' }}>
                                    {activity.priority} Priority
                                </span>
                            </div>
                            <p>
                                <strong>Activity Number:</strong> {activity.activity_number || 'N/A'} |
                                <strong> Program:</strong> {activity.program?.program_name || 'N/A'}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                className="btn btn-primary"
                                onClick={() => navigate(`/activities/edit/${id}`)}
                            >
                                ✏️ Edit Activity
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => navigate('/activities')}
                            >
                                ← Back
                            </button>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="stats-grid" style={{ marginBottom: '20px' }}>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#3498db' }}>👥</div>
                            <div className="stat-details">
                                <div className="stat-label">Planned Participants</div>
                                <div className="stat-value">{activity.planned_participants || 0}</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#2ecc71' }}>✓</div>
                            <div className="stat-details">
                                <div className="stat-label">Actual Participants</div>
                                <div className="stat-value">{activity.actual_participants || 0}</div>
                                <div className="stat-change positive" style={{ fontSize: '12px' }}>
                                    {getParticipantPercentage()}% of planned
                                </div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#f39c12' }}>💰</div>
                            <div className="stat-details">
                                <div className="stat-label">Planned Budget</div>
                                <div className="stat-value" style={{ fontSize: '18px' }}>
                                    {formatCurrency(activity.planned_budget)}
                                </div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#e74c3c' }}>📊</div>
                            <div className="stat-details">
                                <div className="stat-label">Actual Budget</div>
                                <div className="stat-value" style={{ fontSize: '18px' }}>
                                    {formatCurrency(activity.actual_budget)}
                                </div>
                                <div className="stat-change" style={{ fontSize: '12px' }}>
                                    {getBudgetPercentage()}% of planned
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Activity Details */}
                    <div className="card" style={{ marginBottom: '20px' }}>
                        <div style={{ padding: '20px' }}>
                            <h3 style={{ marginBottom: '20px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
                                Activity Information
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                                <div>
                                    <strong>Activity Type:</strong>
                                    <p>{activity.activity_type || 'N/A'}</p>
                                </div>
                                <div>
                                    <strong>Location:</strong>
                                    <p>{activity.location || 'N/A'}</p>
                                </div>
                                <div>
                                    <strong>Start Date:</strong>
                                    <p>{formatDate(activity.start_date)}</p>
                                </div>
                                <div>
                                    <strong>End Date:</strong>
                                    <p>{formatDate(activity.end_date)}</p>
                                </div>
                                {activity.submission_date && (
                                    <div>
                                        <strong>Submission Date:</strong>
                                        <p>{formatDate(activity.submission_date)}</p>
                                    </div>
                                )}
                                {activity.approval_date && (
                                    <div>
                                        <strong>Approval Date:</strong>
                                        <p>{formatDate(activity.approval_date)}</p>
                                    </div>
                                )}
                            </div>

                            {activity.description && (
                                <div style={{ marginTop: '20px' }}>
                                    <strong>Description:</strong>
                                    <p style={{ marginTop: '10px', lineHeight: '1.6' }}>{activity.description}</p>
                                </div>
                            )}

                            {activity.approval_comments && (
                                <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '5px' }}>
                                    <strong>Approval Comments:</strong>
                                    <p style={{ marginTop: '10px', lineHeight: '1.6' }}>{activity.approval_comments}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Budget Progress */}
                    <div className="card">
                        <div style={{ padding: '20px' }}>
                            <h3 style={{ marginBottom: '20px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
                                Budget & Participants Progress
                            </h3>

                            {/* Budget Progress Bar */}
                            <div style={{ marginBottom: '30px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <strong>Budget Utilization</strong>
                                    <span>{getBudgetPercentage()}%</span>
                                </div>
                                <div style={{
                                    width: '100%',
                                    height: '30px',
                                    background: '#e0e0e0',
                                    borderRadius: '15px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${Math.min(getBudgetPercentage(), 100)}%`,
                                        height: '100%',
                                        background: getBudgetPercentage() > 100 ? '#e74c3c' : '#3498db',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        paddingRight: '10px',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        transition: 'width 0.3s ease'
                                    }}>
                                        {formatCurrency(activity.actual_budget)}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', fontSize: '12px', color: '#666' }}>
                                    <span>Planned: {formatCurrency(activity.planned_budget)}</span>
                                    <span>Remaining: {formatCurrency((activity.planned_budget || 0) - (activity.actual_budget || 0))}</span>
                                </div>
                            </div>

                            {/* Participants Progress Bar */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <strong>Participant Achievement</strong>
                                    <span>{getParticipantPercentage()}%</span>
                                </div>
                                <div style={{
                                    width: '100%',
                                    height: '30px',
                                    background: '#e0e0e0',
                                    borderRadius: '15px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${Math.min(getParticipantPercentage(), 100)}%`,
                                        height: '100%',
                                        background: getParticipantPercentage() >= 100 ? '#2ecc71' : '#f39c12',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        paddingRight: '10px',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        transition: 'width 0.3s ease'
                                    }}>
                                        {activity.actual_participants || 0}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', fontSize: '12px', color: '#666' }}>
                                    <span>Planned: {activity.planned_participants || 0}</span>
                                    <span>Remaining: {(activity.planned_participants || 0) - (activity.actual_participants || 0)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActivityDetails;
