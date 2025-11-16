// =====================================================
// ACTIVITY LIST PAGE
// =====================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { activityAPI, programAPI } from '../services/api';
import '../styles/App.css';

const ActivityList = () => {
    const navigate = useNavigate();
    const [activities, setActivities] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Pagination and filters
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [programFilter, setProgramFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [stats, setStats] = useState(null);

    // Fetch activities
    const fetchActivities = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                limit: 10,
                search,
                status: statusFilter,
                program_id: programFilter,
                priority: priorityFilter,
                sortBy: 'created_at',
                sortOrder: 'DESC'
            };

            const response = await activityAPI.getAll(params);

            if (response.data.success) {
                setActivities(response.data.data.activities);
                setTotalPages(response.data.data.pagination.pages);
            }
            setError('');
        } catch (err) {
            setError('Failed to load activities');
            console.error('Error fetching activities:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch programs for filter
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

    // Fetch statistics
    const fetchStats = async () => {
        try {
            const response = await activityAPI.getStats();
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching stats:', err);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, [page, search, statusFilter, programFilter, priorityFilter]);

    useEffect(() => {
        fetchPrograms();
        fetchStats();
    }, []);

    // Handle search
    const handleSearch = (e) => {
        setSearch(e.target.value);
        setPage(1); // Reset to first page
    };

    // Handle delete
    const handleDelete = async (id, title) => {
        if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
            try {
                await activityAPI.delete(id);
                fetchActivities();
                fetchStats();
            } catch (err) {
                alert('Failed to delete activity');
                console.error('Error deleting activity:', err);
            }
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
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

    return (
        <div className="app-container">
            <Sidebar />
            <div className="main-content">
                <Header />
                <div className="content-area">
                    {/* Page Header */}
                    <div className="page-header">
                        <div>
                            <h1>Activities</h1>
                            <p>Manage and view all program activities</p>
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={() => navigate('/activities/create')}
                        >
                            + Create New Activity
                        </button>
                    </div>

                    {/* Statistics Cards */}
                    {stats && (
                        <div className="stats-grid" style={{ marginBottom: '20px' }}>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: '#3498db' }}>📋</div>
                                <div className="stat-details">
                                    <div className="stat-label">Total Activities</div>
                                    <div className="stat-value">{stats.total_activities || 0}</div>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: '#2ecc71' }}>✓</div>
                                <div className="stat-details">
                                    <div className="stat-label">Completed</div>
                                    <div className="stat-value">{stats.completed_activities || 0}</div>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: '#f39c12' }}>⏳</div>
                                <div className="stat-details">
                                    <div className="stat-label">In Progress</div>
                                    <div className="stat-value">{stats.in_progress_activities || 0}</div>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: '#9b59b6' }}>⏰</div>
                                <div className="stat-details">
                                    <div className="stat-label">Pending Approval</div>
                                    <div className="stat-value">{stats.pending_approval || 0}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Filters */}
                    <div className="filters-section">
                        <div className="filters-group">
                            <input
                                type="text"
                                placeholder="Search activities..."
                                value={search}
                                onChange={handleSearch}
                                className="form-input"
                            />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="form-select"
                            >
                                <option value="">All Statuses</option>
                                <option value="Draft">Draft</option>
                                <option value="Planned">Planned</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Pending Approval">Pending Approval</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                            <select
                                value={programFilter}
                                onChange={(e) => {
                                    setProgramFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="form-select"
                            >
                                <option value="">All Programs</option>
                                {programs.map(program => (
                                    <option key={program.program_id} value={program.program_id}>
                                        {program.program_name}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={priorityFilter}
                                onChange={(e) => {
                                    setPriorityFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="form-select"
                            >
                                <option value="">All Priorities</option>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    {/* Activities Table */}
                    <div className="card">
                        <div className="card-body">
                            {loading ? (
                                <div className="loading-spinner">Loading activities...</div>
                            ) : activities.length === 0 ? (
                                <div className="empty-state">
                                    <p>No activities found</p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Activity Number</th>
                                                <th>Title</th>
                                                <th>Program</th>
                                                <th>Type</th>
                                                <th>Start Date</th>
                                                <th>End Date</th>
                                                <th>Budget</th>
                                                <th>Priority</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {activities.map((activity) => (
                                                <tr key={activity.activity_id}>
                                                    <td>{activity.activity_number || 'N/A'}</td>
                                                    <td>
                                                        <div className="text-truncate" style={{ maxWidth: '200px' }}>
                                                            {activity.activity_title}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {activity.program?.program_name || 'N/A'}
                                                    </td>
                                                    <td>{activity.activity_type || 'N/A'}</td>
                                                    <td>{formatDate(activity.start_date)}</td>
                                                    <td>{formatDate(activity.end_date)}</td>
                                                    <td>{formatCurrency(activity.planned_budget)}</td>
                                                    <td>
                                                        <span className={`badge ${getPriorityBadgeClass(activity.priority)}`}>
                                                            {activity.priority}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`badge ${getStatusBadgeClass(activity.status)}`}>
                                                            {activity.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="action-buttons">
                                                            <button
                                                                className="btn-icon btn-view"
                                                                onClick={() => navigate(`/activities/${activity.activity_id}`)}
                                                                title="View Details"
                                                            >
                                                                👁️
                                                            </button>
                                                            <button
                                                                className="btn-icon btn-edit"
                                                                onClick={() => navigate(`/activities/edit/${activity.activity_id}`)}
                                                                title="Edit"
                                                            >
                                                                ✏️
                                                            </button>
                                                            <button
                                                                className="btn-icon btn-delete"
                                                                onClick={() => handleDelete(activity.activity_id, activity.activity_title)}
                                                                title="Delete"
                                                            >
                                                                🗑️
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => setPage(page - 1)}
                                        disabled={page === 1}
                                    >
                                        Previous
                                    </button>
                                    <span className="page-info">
                                        Page {page} of {totalPages}
                                    </span>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => setPage(page + 1)}
                                        disabled={page === totalPages}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActivityList;
