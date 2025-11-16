// =====================================================
// ACTIVITY MODEL
// =====================================================

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Activity = sequelize.define('Activity', {
    activity_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    activity_number: {
        type: DataTypes.STRING(50),
        unique: true
    },
    program_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'programs',
            key: 'program_id'
        }
    },
    activity_title: {
        type: DataTypes.STRING(300),
        allowNull: false
    },
    activity_type: {
        type: DataTypes.STRING(100)
    },
    description: {
        type: DataTypes.TEXT
    },
    location: {
        type: DataTypes.STRING(200)
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    end_date: {
        type: DataTypes.DATEONLY
    },
    planned_participants: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    actual_participants: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    planned_budget: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00
    },
    actual_budget: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00
    },
    status: {
        type: DataTypes.ENUM('Planned', 'In Progress', 'Completed', 'Cancelled', 'Pending Approval', 'Approved', 'Rejected', 'Draft'),
        defaultValue: 'Draft'
    },
    priority: {
        type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
        defaultValue: 'Medium'
    },
    submission_date: {
        type: DataTypes.DATE
    },
    approval_date: {
        type: DataTypes.DATE
    },
    approved_by: {
        type: DataTypes.UUID,
        references: {
            model: 'users',
            key: 'user_id'
        }
    },
    approval_comments: {
        type: DataTypes.TEXT
    },
    created_by: {
        type: DataTypes.UUID,
        references: {
            model: 'users',
            key: 'user_id'
        }
    }
}, {
    tableName: 'activities',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
        beforeSave: (activity) => {
            // Set submission_date when status changes to Pending Approval
            if (activity.changed('status') && activity.status === 'Pending Approval' && !activity.submission_date) {
                activity.submission_date = new Date();
            }

            // Set approval_date when status changes to Approved
            if (activity.changed('status') && activity.status === 'Approved' && !activity.approval_date) {
                activity.approval_date = new Date();
            }
        }
    }
});

module.exports = Activity;
