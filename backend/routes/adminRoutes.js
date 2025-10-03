const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAdminStats,
  getAllRegistrations,
  updateRegistrationStatus,
  createEvent,
  updateEvent,
  deleteEvent,
  getAllEvents,
  createNotification,
  getUserManagement,
  updateUserRole
} = require('../controllers/adminController');

const { getAllContacts, updateContactStatus } = require('../controllers/CreateContact');

// Import middlewares
const {
  isAuthenticated,
  isAdmin,
  isAdminOrModerator,
  hasPermission,
  logAdminAction,
  adminRateLimit
} = require('../middlewares/adminMiddleware');

// Apply authentication and rate limiting to all admin routes
router.use(isAuthenticated);
router.use(adminRateLimit());

// Dashboard and Analytics Routes
router.get('/stats', 
  isAdminOrModerator,
  logAdminAction('VIEW_ADMIN_STATS'),
  getAdminStats
);

// Event Management Routes
router.get('/events', 
  isAdminOrModerator,
  hasPermission(['read:events']),
  logAdminAction('VIEW_EVENTS'),
  getAllEvents
);

router.post('/events', 
  isAdminOrModerator,
  hasPermission(['create:events']),
  logAdminAction('CREATE_EVENT'),
  createEvent
);

router.put('/events/:eventId', 
  isAdminOrModerator,
  hasPermission(['update:events']),
  logAdminAction('UPDATE_EVENT'),
  updateEvent
);

router.delete('/events/:eventId', 
  isAdmin,
  hasPermission(['delete:events']),
  logAdminAction('DELETE_EVENT'),
  deleteEvent
);

// Registration Management Routes
router.get('/registrations', 
  isAdminOrModerator,
  hasPermission(['read:registrations']),
  logAdminAction('VIEW_REGISTRATIONS'),
  getAllRegistrations
);

router.put('/registrations/:registrationId', 
  isAdminOrModerator,
  hasPermission(['update:registrations']),
  logAdminAction('UPDATE_REGISTRATION_STATUS'),
  updateRegistrationStatus
);

// Contact Management Routes
router.get('/contacts', 
  isAdminOrModerator,
  hasPermission(['read:contacts']),
  logAdminAction('VIEW_CONTACTS'),
  getAllContacts
);

router.put('/contacts/:contactId', 
  isAdminOrModerator,
  hasPermission(['update:contacts']),
  logAdminAction('UPDATE_CONTACT_STATUS'),
  updateContactStatus
);

// User Management Routes
router.get('/users', 
  isAdmin,
  hasPermission(['read:users']),
  logAdminAction('VIEW_USERS'),
  getUserManagement
);

router.put('/users/:userId/role', 
  isAdmin,
  hasPermission(['update:users']),
  logAdminAction('UPDATE_USER_ROLE'),
  updateUserRole
);

// Notification Management Routes
router.post('/notifications', 
  isAdmin,
  hasPermission(['create:notifications']),
  logAdminAction('CREATE_NOTIFICATION'),
  createNotification
);

// Get notifications for management
router.get('/notifications', 
  isAdminOrModerator,
  logAdminAction('VIEW_NOTIFICATIONS'),
  async (req, res) => {
    try {
      const { Notification } = require('../models/NotificationSchema');
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const [notifications, total] = await Promise.all([
        Notification.find({})
          .populate('createdBy', 'name email')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Notification.countDocuments()
      ]);

      res.status(200).json({
        success: true,
        notifications,
        pagination: {
          current: page,
          total: Math.ceil(total / limit),
          count: notifications.length,
          totalNotifications: total
        }
      });

    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  }
);

// Update notification status
router.put('/notifications/:notificationId', 
  isAdmin,
  logAdminAction('UPDATE_NOTIFICATION'),
  async (req, res) => {
    try {
      const { notificationId } = req.params;
      const { isActive, expiresAt } = req.body;
      const { Notification } = require('../models/NotificationSchema');

      const notification = await Notification.findByIdAndUpdate(
        notificationId,
        { 
          isActive: isActive !== undefined ? isActive : undefined,
          expiresAt: expiresAt ? new Date(expiresAt) : undefined
        },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      res.status(200).json({
        success: true,
        message: 'Notification updated successfully',
        notification
      });

    } catch (error) {
      console.error('Update notification error:', error);
      res.status(500).json({ error: 'Failed to update notification' });
    }
  }
);

// Analytics and Reports Routes
router.get('/analytics/registrations', 
  isAdminOrModerator,
  hasPermission(['read:analytics']),
  logAdminAction('VIEW_REGISTRATION_ANALYTICS'),
  async (req, res) => {
    try {
      const Registration = require('../models/EventRegistrationSchema');
      const { timeframe = '30d' } = req.query;
      
      // Calculate date range
      const now = new Date();
      let startDate = new Date();
      
      switch (timeframe) {
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        default:
          startDate.setDate(now.getDate() - 30);
      }

      // Aggregate registration data
      const analytics = await Registration.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
        }
      ]);

      // College-wise registrations
      const collegeStats = await Registration.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$college',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 10
        }
      ]);

      res.status(200).json({
        success: true,
        analytics: {
          timeframe,
          registrationTrend: analytics,
          topColleges: collegeStats,
          totalRegistrations: analytics.reduce((sum, item) => sum + item.count, 0)
        }
      });

    } catch (error) {
      console.error('Registration analytics error:', error);
      res.status(500).json({ error: 'Failed to fetch registration analytics' });
    }
  }
);

// Export registrations to CSV
router.get('/export/registrations', 
  isAdminOrModerator,
  hasPermission(['read:registrations']),
  logAdminAction('EXPORT_REGISTRATIONS'),
  async (req, res) => {
    try {
      const Registration = require('../models/EventRegistrationSchema');
      const { eventId } = req.query;
      
      let filter = {};
      if (eventId) filter.eventId = eventId;

      const registrations = await Registration.find(filter)
        .populate('eventId', 'title date')
        .sort({ createdAt: -1 });

      // Convert to CSV format
      const csvHeaders = [
        'Name', 'Email', 'Phone', 'College', 'Year', 'Branch', 
        'Event', 'Registration Date', 'Status'
      ];

      const csvRows = registrations.map(reg => [
        reg.fullName,
        reg.email,
        reg.phone || '',
        reg.college,
        reg.year,
        reg.branch,
        reg.eventId?.title || 'Unknown Event',
        reg.createdAt.toISOString().split('T')[0],
        reg.status || 'registered'
      ]);

      const csvContent = [
        csvHeaders.join(','),
        ...csvRows.map(row => row.map(field => `"${field}"`).join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="registrations.csv"');
      res.send(csvContent);

    } catch (error) {
      console.error('Export registrations error:', error);
      res.status(500).json({ error: 'Failed to export registrations' });
    }
  }
);

// System health check
router.get('/health', 
  isAdmin,
  logAdminAction('SYSTEM_HEALTH_CHECK'),
  async (req, res) => {
    try {
      const mongoose = require('mongoose');
      
      const health = {
        status: 'healthy',
        timestamp: new Date(),
        services: {
          database: {
            status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            readyState: mongoose.connection.readyState
          },
          memory: {
            used: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
            total: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100
          },
          uptime: Math.round(process.uptime())
        }
      };

      res.status(200).json(health);

    } catch (error) {
      console.error('Health check error:', error);
      res.status(500).json({ 
        status: 'unhealthy',
        error: 'Health check failed'
      });
    }
  }
);

module.exports = router;