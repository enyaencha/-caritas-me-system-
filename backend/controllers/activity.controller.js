// =====================================================
// ACTIVITY CONTROLLER
// =====================================================

const { Op } = require('sequelize');
const Activity = require('../models/Activity');
const Program = require('../models/Program');
const sequelize = require('../config/database');

/**
 * @desc    Get all activities with search and filter
 * @route   GET /api/v1/activities
 * @access  Private
 */
exports.getAllActivities = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = '',
            status = '',
            program_id = '',
            priority = '',
            activity_type = '',
            sortBy = 'created_at',
            sortOrder = 'DESC'
        } = req.query;

        // Build where clause for filtering
        const whereClause = {};

        // Search by title, activity number, or location
        if (search) {
            whereClause[Op.or] = [
                { activity_title: { [Op.iLike]: `%${search}%` } },
                { activity_number: { [Op.iLike]: `%${search}%` } },
                { location: { [Op.iLike]: `%${search}%` } }
            ];
        }

        // Filter by status
        if (status) {
            whereClause.status = status;
        }

        // Filter by program
        if (program_id) {
            whereClause.program_id = program_id;
        }

        // Filter by priority
        if (priority) {
            whereClause.priority = priority;
        }

        // Filter by activity type
        if (activity_type) {
            whereClause.activity_type = { [Op.iLike]: `%${activity_type}%` };
        }

        // Calculate pagination
        const offset = (page - 1) * limit;

        // Fetch activities with program details
        const { count, rows: activities } = await Activity.findAndCountAll({
            where: whereClause,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [[sortBy, sortOrder]],
            include: [
                {
                    model: Program,
                    as: 'program',
                    attributes: ['program_id', 'program_name', 'program_code']
                }
            ]
        });

        res.json({
            success: true,
            data: {
                activities,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    pages: Math.ceil(count / limit),
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get activities error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching activities',
            error: error.message
        });
    }
};

/**
 * @desc    Get single activity by ID
 * @route   GET /api/v1/activities/:id
 * @access  Private
 */
exports.getActivityById = async (req, res) => {
    try {
        const { id } = req.params;

        const activity = await Activity.findByPk(id, {
            include: [
                {
                    model: Program,
                    as: 'program',
                    attributes: ['program_id', 'program_name', 'program_code', 'category_id']
                }
            ]
        });

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        res.json({
            success: true,
            data: { activity }
        });

    } catch (error) {
        console.error('Get activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching activity',
            error: error.message
        });
    }
};

/**
 * @desc    Create new activity
 * @route   POST /api/v1/activities
 * @access  Private
 */
exports.createActivity = async (req, res) => {
    try {
        const {
            activity_number,
            program_id,
            activity_title,
            activity_type,
            description,
            location,
            start_date,
            end_date,
            planned_participants,
            actual_participants,
            planned_budget,
            actual_budget,
            status,
            priority,
            created_by
        } = req.body;

        // Validate required fields
        if (!program_id || !activity_title || !start_date) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields (program_id, activity_title, start_date)'
            });
        }

        // Verify program exists
        const program = await Program.findByPk(program_id);
        if (!program) {
            return res.status(400).json({
                success: false,
                message: 'Invalid program ID'
            });
        }

        // Generate activity number if not provided
        let finalActivityNumber = activity_number;
        if (!finalActivityNumber) {
            const lastActivity = await Activity.findOne({
                where: { program_id },
                order: [['created_at', 'DESC']]
            });

            const count = await Activity.count({ where: { program_id } });
            finalActivityNumber = `${program.program_code}-ACT-${String(count + 1).padStart(4, '0')}`;
        }

        // Create activity
        const activity = await Activity.create({
            activity_number: finalActivityNumber,
            program_id,
            activity_title,
            activity_type,
            description,
            location,
            start_date,
            end_date,
            planned_participants: planned_participants || 0,
            actual_participants: actual_participants || 0,
            planned_budget: planned_budget || 0,
            actual_budget: actual_budget || 0,
            status: status || 'Draft',
            priority: priority || 'Medium',
            created_by
        });

        // Fetch created activity with program details
        const createdActivity = await Activity.findByPk(activity.activity_id, {
            include: [
                {
                    model: Program,
                    as: 'program',
                    attributes: ['program_id', 'program_name', 'program_code']
                }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Activity created successfully',
            data: { activity: createdActivity }
        });

    } catch (error) {
        console.error('Create activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating activity',
            error: error.message
        });
    }
};

/**
 * @desc    Update activity
 * @route   PUT /api/v1/activities/:id
 * @access  Private
 */
exports.updateActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Find activity
        const activity = await Activity.findByPk(id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        // If program_id is being updated, verify new program exists
        if (updateData.program_id && updateData.program_id !== activity.program_id) {
            const program = await Program.findByPk(updateData.program_id);
            if (!program) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid program ID'
                });
            }
        }

        // Handle approval
        if (updateData.status === 'Approved' && req.user) {
            updateData.approved_by = req.user.user_id;
            updateData.approval_date = new Date();
        }

        // Update activity
        await activity.update(updateData);

        // Fetch updated activity with program details
        const updatedActivity = await Activity.findByPk(id, {
            include: [
                {
                    model: Program,
                    as: 'program',
                    attributes: ['program_id', 'program_name', 'program_code']
                }
            ]
        });

        res.json({
            success: true,
            message: 'Activity updated successfully',
            data: { activity: updatedActivity }
        });

    } catch (error) {
        console.error('Update activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating activity',
            error: error.message
        });
    }
};

/**
 * @desc    Delete activity
 * @route   DELETE /api/v1/activities/:id
 * @access  Private
 */
exports.deleteActivity = async (req, res) => {
    try {
        const { id } = req.params;

        const activity = await Activity.findByPk(id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        await activity.destroy();

        res.json({
            success: true,
            message: 'Activity deleted successfully'
        });

    } catch (error) {
        console.error('Delete activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting activity',
            error: error.message
        });
    }
};

/**
 * @desc    Get activity statistics
 * @route   GET /api/v1/activities/stats
 * @access  Private
 */
exports.getActivityStats = async (req, res) => {
    try {
        const { program_id } = req.query;
        const whereClause = program_id ? { program_id } : {};

        const stats = await Activity.findAll({
            where: whereClause,
            attributes: [
                [sequelize.fn('COUNT', sequelize.col('activity_id')), 'total_activities'],
                [sequelize.fn('COUNT', sequelize.literal("CASE WHEN status = 'Completed' THEN 1 END")), 'completed_activities'],
                [sequelize.fn('COUNT', sequelize.literal("CASE WHEN status = 'In Progress' THEN 1 END")), 'in_progress_activities'],
                [sequelize.fn('COUNT', sequelize.literal("CASE WHEN status = 'Planned' THEN 1 END")), 'planned_activities'],
                [sequelize.fn('COUNT', sequelize.literal("CASE WHEN status = 'Pending Approval' THEN 1 END")), 'pending_approval'],
                [sequelize.fn('SUM', sequelize.col('planned_budget')), 'total_planned_budget'],
                [sequelize.fn('SUM', sequelize.col('actual_budget')), 'total_actual_budget'],
                [sequelize.fn('SUM', sequelize.col('planned_participants')), 'total_planned_participants'],
                [sequelize.fn('SUM', sequelize.col('actual_participants')), 'total_actual_participants']
            ],
            raw: true
        });

        res.json({
            success: true,
            data: stats[0]
        });

    } catch (error) {
        console.error('Get activity stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching activity statistics',
            error: error.message
        });
    }
};
