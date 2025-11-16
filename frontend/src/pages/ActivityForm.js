// =====================================================
// ACTIVITY FORM PAGE (Create/Edit)
// =====================================================

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { activityAPI, programAPI } from '../services/api';
import '../styles/App.css';

const ActivityForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [programs, setPrograms] = useState([]);

    const [formData, setFormData] = useState({
        program_id: '',
        activity_title: '',
        activity_type: '',
        description: '',
        location: '',
        start_date: '',
        end_date: '',
        planned_participants: '',
        actual_participants: '',
        planned_budget: '',
        actual_budget: '',
        priority: 'Medium',
        status: 'Draft'
    });

    // Fetch programs and activity data
    useEffect(() => {
        fetchPrograms();
        if (isEditMode) {
            fetchActivity();
        }
    }, [id]);

    const fetchPrograms = async () => {
        try {
            const response = await programAPI.getAll({ limit: 100 });
            if (response.data.success) {
                setPrograms(response.data.data.programs);
            }
        } catch (err) {
            console.error('Error fetching programs:', err);
        }
    };

    const fetchActivity = async () => {
        try {
            setLoading(true);
            const response = await activityAPI.getById(id);
            if (response.data.success) {
                const activity = response.data.data.activity;
                setFormData({
                    program_id: activity.program_id || '',
                    activity_title: activity.activity_title || '',
                    activity_type: activity.activity_type || '',
                    description: activity.description || '',
                    location: activity.location || '',
                    start_date: activity.start_date ? activity.start_date.split('T')[0] : '',
                    end_date: activity.end_date ? activity.end_date.split('T')[0] : '',
                    planned_participants: activity.planned_participants || '',
                    actual_participants: activity.actual_participants || '',
                    planned_budget: activity.planned_budget || '',
                    actual_budget: activity.actual_budget || '',
                    priority: activity.priority || 'Medium',
                    status: activity.status || 'Draft'
                });
            }
        } catch (err) {
            setError('Failed to load activity data');
            console.error('Error fetching activity:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e, isDraft = false) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validation
        if (!formData.program_id || !formData.activity_title || !formData.start_date) {
            setError('Please fill in all required fields (Program, Title, Start Date)');
            return;
        }

        try {
            setLoading(true);

            // Get current user from localStorage
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            // Prepare data with status
            const submitData = {
                ...formData,
                planned_participants: formData.planned_participants || 0,
                actual_participants: formData.actual_participants || 0,
                planned_budget: formData.planned_budget || 0,
                actual_budget: formData.actual_budget || 0,
                status: isDraft ? 'Draft' : 'Pending Approval',
                created_by: user.user_id
            };

            let response;
            if (isEditMode) {
                response = await activityAPI.update(id, submitData);
                setSuccess(`Activity ${isDraft ? 'saved as draft' : 'submitted for approval'} successfully!`);
            } else {
                response = await activityAPI.create(submitData);
                setSuccess(`Activity ${isDraft ? 'saved as draft' : 'submitted for approval'} successfully!`);
            }

            setTimeout(() => {
                navigate('/activities');
            }, 1500);

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save activity');
            console.error('Error saving activity:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <Sidebar />
            <div className="main-content">
                <Header />
                <div className="content-area">
                    {/* Page Header */}
                    <div className="page-header">
                        <div>
                            <h1>{isEditMode ? 'Edit Activity' : 'Create New Activity'}</h1>
                            <p>{isEditMode ? 'Update activity information' : 'Create a new program activity'}</p>
                        </div>
                        <button
                            className="btn btn-secondary"
                            onClick={() => navigate('/activities')}
                        >
                            ← Back to Activities
                        </button>
                    </div>

                    {/* Messages */}
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success">
                            {success}
                        </div>
                    )}

                    {/* Form */}
                    <div className="card">
                        <form onSubmit={(e) => handleSubmit(e, false)}>
                            {/* Basic Information */}
                            <div style={{ marginBottom: '30px' }}>
                                <h3 style={{ marginBottom: '20px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
                                    Basic Information
                                </h3>
                                <div className="form-grid">
                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="form-label">Program *</label>
                                        <select
                                            name="program_id"
                                            className="form-control"
                                            value={formData.program_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select a program</option>
                                            {programs.map(program => (
                                                <option key={program.program_id} value={program.program_id}>
                                                    {program.program_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="form-label">Activity Title *</label>
                                        <input
                                            type="text"
                                            name="activity_title"
                                            className="form-control"
                                            value={formData.activity_title}
                                            onChange={handleChange}
                                            placeholder="Enter activity title"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Activity Type</label>
                                        <select
                                            name="activity_type"
                                            className="form-control"
                                            value={formData.activity_type}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select type</option>
                                            <option value="Training">Training</option>
                                            <option value="Workshop">Workshop</option>
                                            <option value="Distribution">Distribution</option>
                                            <option value="Community Meeting">Community Meeting</option>
                                            <option value="Assessment">Assessment</option>
                                            <option value="Monitoring Visit">Monitoring Visit</option>
                                            <option value="Awareness Campaign">Awareness Campaign</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Priority</label>
                                        <select
                                            name="priority"
                                            className="form-control"
                                            value={formData.priority}
                                            onChange={handleChange}
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                            <option value="Critical">Critical</option>
                                        </select>
                                    </div>

                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="form-label">Location</label>
                                        <input
                                            type="text"
                                            name="location"
                                            className="form-control"
                                            value={formData.location}
                                            onChange={handleChange}
                                            placeholder="Enter location"
                                        />
                                    </div>

                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="form-label">Description</label>
                                        <textarea
                                            name="description"
                                            className="form-control"
                                            value={formData.description}
                                            onChange={handleChange}
                                            rows="4"
                                            placeholder="Enter detailed description of the activity"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Schedule */}
                            <div style={{ marginBottom: '30px' }}>
                                <h3 style={{ marginBottom: '20px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
                                    Schedule
                                </h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Start Date *</label>
                                        <input
                                            type="date"
                                            name="start_date"
                                            className="form-control"
                                            value={formData.start_date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">End Date</label>
                                        <input
                                            type="date"
                                            name="end_date"
                                            className="form-control"
                                            value={formData.end_date}
                                            onChange={handleChange}
                                            min={formData.start_date}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Participants */}
                            <div style={{ marginBottom: '30px' }}>
                                <h3 style={{ marginBottom: '20px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
                                    Participants
                                </h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Planned Participants</label>
                                        <input
                                            type="number"
                                            name="planned_participants"
                                            className="form-control"
                                            value={formData.planned_participants}
                                            onChange={handleChange}
                                            min="0"
                                            placeholder="0"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Actual Participants</label>
                                        <input
                                            type="number"
                                            name="actual_participants"
                                            className="form-control"
                                            value={formData.actual_participants}
                                            onChange={handleChange}
                                            min="0"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Budget */}
                            <div style={{ marginBottom: '30px' }}>
                                <h3 style={{ marginBottom: '20px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
                                    Budget
                                </h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Planned Budget (KES)</label>
                                        <input
                                            type="number"
                                            name="planned_budget"
                                            className="form-control"
                                            value={formData.planned_budget}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Actual Budget (KES)</label>
                                        <input
                                            type="number"
                                            name="actual_budget"
                                            className="form-control"
                                            value={formData.actual_budget}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="form-actions" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '30px' }}>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => navigate('/activities')}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-info"
                                    onClick={(e) => handleSubmit(e, true)}
                                    disabled={loading}
                                >
                                    {loading ? 'Saving...' : 'Save as Draft'}
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Submitting...' : 'Submit for Approval'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActivityForm;
