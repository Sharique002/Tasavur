const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Startup = require('../models/Startup');
const MentorshipRequest = require('../models/MentorshipRequest');

/**
 * Admin Routes
 * Handles administrative statistics, audit logs, and data export
 */

// =============================================================================
// STATS
// =============================================================================

/**
 * @route   GET /api/admin/stats
 * @desc    Get system-wide statistics for admin dashboard
 * @access  Protected (Admin)
 */
router.get('/stats', protect, authorize('admin'), async (req, res) => {
    try {
        const [
            totalUsers,
            totalStartups,
            totalMentors,
            totalApplications
        ] = await Promise.all([
            User.countDocuments({ isActive: true }),
            Startup.countDocuments(),
            User.countDocuments({ role: 'mentor', isActive: true }),
            MentorshipRequest.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            users: { total: totalUsers },
            startups: { total: totalStartups },
            mentors: { total: totalMentors },
            applications: { total: totalApplications },
            timestamp: new Date()
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching system statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// =============================================================================
// GROWTH CHART
// =============================================================================

/**
 * @route   GET /api/admin/growth-chart
 * @desc    Get monthly growth data for Users, Startups, and Mentorship Requests
 * @access  Protected (Admin)
 */
router.get('/growth-chart', protect, authorize('admin'), async (req, res) => {
    try {
        const months = parseInt(req.query.months) || 6;
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

        // MongoDB aggregation pipeline to group by year-month
        const monthlyPipeline = [
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ];

        // Mentor-specific pipeline (filter by role)
        const mentorPipeline = [
            { $match: { createdAt: { $gte: startDate }, role: 'mentor' } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ];

        // Investor-specific pipeline (filter by role)
        const investorPipeline = [
            { $match: { createdAt: { $gte: startDate }, role: 'investor' } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ];

        const [usersGrowth, startupsGrowth, mentorsGrowth, investorsGrowth] = await Promise.all([
            User.aggregate(monthlyPipeline),
            Startup.aggregate(monthlyPipeline),
            User.aggregate(mentorPipeline),
            User.aggregate(investorPipeline)
        ]);

        // Build a full monthly labels array and fill in zero values
        const labels = [];
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            labels.push({
                year: d.getFullYear(),
                month: d.getMonth() + 1, // 1-indexed
                label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
            });
        }

        // Helper to map aggregation results to label array
        const mapToLabels = (aggResult) => {
            return labels.map(l => {
                const found = aggResult.find(r => r._id.year === l.year && r._id.month === l.month);
                return found ? found.count : 0;
            });
        };

        // Get pre-period totals (everything before startDate) for cumulative baseline
        const [preUsers, preStartups, preMentors, preInvestors] = await Promise.all([
            User.countDocuments({ createdAt: { $lt: startDate } }),
            Startup.countDocuments({ createdAt: { $lt: startDate } }),
            User.countDocuments({ createdAt: { $lt: startDate }, role: 'mentor' }),
            User.countDocuments({ createdAt: { $lt: startDate }, role: 'investor' })
        ]);

        const usersMonthly = mapToLabels(usersGrowth);
        const startupsMonthly = mapToLabels(startupsGrowth);
        const mentorsMonthly = mapToLabels(mentorsGrowth);
        const investorsMonthly = mapToLabels(investorsGrowth);

        // Cumulative with baseline
        const addBaseline = (arr, base) => {
            let sum = base;
            return arr.map(v => { sum += v; return sum; });
        };

        res.status(200).json({
            success: true,
            labels: labels.map(l => l.label),
            series: {
                users: { monthly: usersMonthly, cumulative: addBaseline(usersMonthly, preUsers) },
                startups: { monthly: startupsMonthly, cumulative: addBaseline(startupsMonthly, preStartups) },
                mentors: { monthly: mentorsMonthly, cumulative: addBaseline(mentorsMonthly, preMentors) },
                investors: { monthly: investorsMonthly, cumulative: addBaseline(investorsMonthly, preInvestors) }
            }
        });
    } catch (error) {
        console.error('Growth chart error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching growth chart data',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// =============================================================================
// USERS
// =============================================================================

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filtering
 * @access  Protected (Admin)
 */
router.get('/users', protect, authorize('admin'), async (req, res) => {
    try {
        const { role, isActive, search, page = 1, limit = 10 } = req.query;
        const filter = {};

        if (role) filter.role = role;
        if (isActive !== undefined) filter.isActive = isActive === 'true';
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const [users, count] = await Promise.all([
            User.find(filter)
                .select('-password')
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .lean(),
            User.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            count,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            data: users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching users'
        });
    }
});

// =============================================================================
// AUDIT LOGS
// =============================================================================

/**
 * @route   GET /api/admin/audit-logs
 * @desc    Get recent system activity (audit logs)
 * @access  Protected (Admin)
 */
router.get('/audit-logs', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Aggregate recent activity from different collections
        const [recentUsers, recentStartups, recentRequests] = await Promise.all([
            User.find()
                .select('name email role isActive createdAt updatedAt')
                .sort({ updatedAt: -1 })
                .limit(20)
                .lean(),
            Startup.find()
                .select('name domain stage status createdAt updatedAt')
                .sort({ updatedAt: -1 })
                .limit(20)
                .lean(),
            MentorshipRequest.find()
                .select('topic status urgency createdAt updatedAt')
                .populate('requestedBy', 'name email')
                .sort({ updatedAt: -1 })
                .limit(20)
                .lean()
        ]);

        // Build unified log entries
        const logs = [];

        recentUsers.forEach(u => {
            const isNew = u.createdAt && u.updatedAt &&
                Math.abs(new Date(u.createdAt) - new Date(u.updatedAt)) < 1000;
            logs.push({
                id: u._id,
                type: 'user',
                action: isNew ? 'User Registered' : 'User Updated',
                target: u.name,
                detail: `${u.role} — ${u.email}`,
                status: u.isActive ? 'active' : 'inactive',
                timestamp: u.updatedAt || u.createdAt,
            });
        });

        recentStartups.forEach(s => {
            const isNew = s.createdAt && s.updatedAt &&
                Math.abs(new Date(s.createdAt) - new Date(s.updatedAt)) < 1000;
            logs.push({
                id: s._id,
                type: 'startup',
                action: isNew ? 'Startup Created' : 'Startup Updated',
                target: s.name,
                detail: `${s.domain || 'N/A'} · ${s.stage || 'N/A'}`,
                status: (s.status || 'pending').toLowerCase(),
                timestamp: s.updatedAt || s.createdAt,
            });
        });

        recentRequests.forEach(r => {
            const isNew = r.createdAt && r.updatedAt &&
                Math.abs(new Date(r.createdAt) - new Date(r.updatedAt)) < 1000;
            logs.push({
                id: r._id,
                type: 'mentorship',
                action: isNew ? 'Request Created' : 'Request Updated',
                target: r.topic,
                detail: r.requestedBy ? `by ${r.requestedBy.name}` : 'Unknown user',
                status: (r.status || 'pending').toLowerCase(),
                timestamp: r.updatedAt || r.createdAt,
            });
        });

        // Sort by timestamp descending
        logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // Paginate
        const paginated = logs.slice(skip, skip + parseInt(limit));

        res.status(200).json({
            success: true,
            count: logs.length,
            totalPages: Math.ceil(logs.length / parseInt(limit)),
            currentPage: parseInt(page),
            data: paginated
        });
    } catch (error) {
        console.error('Audit logs error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching audit logs',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// =============================================================================
// EXPORT DATA
// =============================================================================

/**
 * @route   GET /api/admin/export
 * @desc    Export system data as JSON
 * @access  Protected (Admin)
 */
router.get('/export', protect, authorize('admin'), async (req, res) => {
    try {
        const { type = 'all' } = req.query;

        const exportData = {};

        if (type === 'all' || type === 'users') {
            exportData.users = await User.find()
                .select('-password -loginAttempts -lockUntil -refreshTokens')
                .lean();
        }

        if (type === 'all' || type === 'startups') {
            exportData.startups = await Startup.find()
                .populate('founder', 'name email')
                .lean();
        }

        if (type === 'all' || type === 'mentorship') {
            exportData.mentorshipRequests = await MentorshipRequest.find()
                .populate('requestedBy', 'name email')
                .populate('startup', 'name')
                .lean();
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="tasavur-export-${type}-${timestamp}.json"`);

        res.status(200).json({
            success: true,
            exportedAt: new Date().toISOString(),
            type,
            data: exportData
        });
    } catch (error) {
        console.error('Export data error:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting data',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
