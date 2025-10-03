const Event = require('../models/EventSchema');
const Registration = require('../models/EventRegistrationSchema');
const RSVP = require('../models/RSVP');
const Contact = require('../models/ContactSchema');
const User = require('../models/User');

// Get admin dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalEvents,
      totalRegistrations,
      totalContacts,
      recentRegistrations,
      upcomingEvents
    ] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Registration.countDocuments(),
      Contact.countDocuments(),
      Registration.find({}).sort({ createdAt: -1 }).limit(5).populate('eventId'),
      Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(3)
    ]);

    // Get monthly registration stats
    const monthlyStats = await Registration.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalEvents,
        totalRegistrations,
        totalContacts,
        monthlyStats,
        recentRegistrations,
        upcomingEvents
      }
    });

  } catch (error) {
    console.error('Admin stats error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch admin statistics' 
    });
  }
};

// Get all registrations with pagination and filters
const getAllRegistrations = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const eventId = req.query.eventId;
    const status = req.query.status;
    const search = req.query.search;

    // Build filter object
    let filter = {};
    if (eventId) filter.eventId = eventId;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } }
      ];
    }

    const [registrations, total] = await Promise.all([
      Registration.find(filter)
        .populate('eventId', 'title date')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Registration.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      registrations,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: registrations.length,
        totalRegistrations: total
      }
    });

  } catch (error) {
    console.error('Get registrations error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch registrations' 
    });
  }
};

// Update registration status
const updateRegistrationStatus = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = ['registered', 'waitlisted', 'cancelled', 'attended'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const registration = await Registration.findByIdAndUpdate(
      registrationId,
      { 
        status,
        adminNotes: adminNotes || '',
        updatedBy: req.user._id,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('eventId', 'title date');

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Registration status updated successfully',
      registration
    });

  } catch (error) {
    console.error('Update registration status error:', error);
    return res.status(500).json({ 
      error: 'Failed to update registration status' 
    });
  }
};

// Create new event
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      venue,
      capacity,
      registrationDeadline,
      eventType,
      tags,
      speakers,
      agenda,
      requirements,
      resources
    } = req.body;

    // Validation
    if (!title || !description || !date || !venue) {
      return res.status(400).json({
        error: 'Title, description, date, and venue are required'
      });
    }

    const event = new Event({
      title: title.trim(),
      description: description.trim(),
      date: new Date(date),
      time: time || '10:00',
      venue: venue.trim(),
      capacity: capacity || 100,
      registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
      eventType: eventType || 'workshop',
      tags: tags ? tags.map(tag => tag.trim().toLowerCase()) : [],
      speakers: speakers || [],
      agenda: agenda || [],
      requirements: requirements || '',
      resources: resources || [],
      createdBy: req.user._id,
      status: 'draft'
    });

    await event.save();

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event
    });

  } catch (error) {
    console.error('Create event error:', error);
    return res.status(500).json({ 
      error: 'Failed to create event',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update event
const updateEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const updateData = { ...req.body };
    
    // Add audit fields
    updateData.updatedBy = req.user._id;
    updateData.updatedAt = new Date();

    // Clean and validate data
    if (updateData.tags) {
      updateData.tags = updateData.tags.map(tag => tag.trim().toLowerCase());
    }

    const event = await Event.findByIdAndUpdate(
      eventId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      event
    });

  } catch (error) {
    console.error('Update event error:', error);
    return res.status(500).json({ 
      error: 'Failed to update event' 
    });
  }
};

// Delete event
const deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Check if event has registrations
    const registrationCount = await Registration.countDocuments({ eventId });
    
    if (registrationCount > 0) {
      return res.status(400).json({
        error: `Cannot delete event with ${registrationCount} registrations. Cancel or transfer registrations first.`
      });
    }

    const event = await Event.findByIdAndDelete(eventId);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });

  } catch (error) {
    console.error('Delete event error:', error);
    return res.status(500).json({ 
      error: 'Failed to delete event' 
    });
  }
};

// Get all events for admin
const getAllEvents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status;
    const eventType = req.query.eventType;
    const search = req.query.search;

    // Build filter
    let filter = {};
    if (status) filter.status = status;
    if (eventType) filter.eventType = eventType;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Event.countDocuments(filter)
    ]);

    // Add registration counts for each event
    const eventsWithStats = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({ 
          eventId: event._id 
        });
        return {
          ...event.toObject(),
          registrationCount
        };
      })
    );

    return res.status(200).json({
      success: true,
      events: eventsWithStats,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: events.length,
        totalEvents: total
      }
    });

  } catch (error) {
    console.error('Get events error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch events' 
    });
  }
};

// Create system notification/alert
const createNotification = async (req, res) => {
  try {
    const { title, message, type, targetAudience, expiresAt, priority } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        error: 'Title and message are required'
      });
    }

    const notification = new Notification({
      title: title.trim(),
      message: message.trim(),
      type: type || 'info',
      targetAudience: targetAudience || 'all',
      priority: priority || 'medium',
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      createdBy: req.user._id,
      isActive: true
    });

    await notification.save();

    // In real app, you might want to send push notifications here
    // or trigger email notifications based on targetAudience

    return res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      notification
    });

  } catch (error) {
    console.error('Create notification error:', error);
    return res.status(500).json({ 
      error: 'Failed to create notification' 
    });
  }
};

// Get user management data
const getUserManagement = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const role = req.query.role;
    const search = req.query.search;

    // Build filter
    let filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: users.length,
        totalUsers: total
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch users' 
    });
  }
};

// Update user role
const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const validRoles = ['user', 'admin', 'moderator'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        error: 'Invalid role. Must be one of: ' + validRoles.join(', ')
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      user
    });

  } catch (error) {
    console.error('Update user role error:', error);
    return res.status(500).json({ 
      error: 'Failed to update user role' 
    });
  }
};

module.exports = {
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
};