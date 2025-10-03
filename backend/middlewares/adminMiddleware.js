const User = require('../models/User');

// Middleware to check if user is authenticated
const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '') || 
                  req.cookies?.token;

    if (!token) {
      return res.status(401).json({ 
        error: 'Access denied. No token provided.' 
      });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ilovenobody');
    
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid token. User not found.' 
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ 
      error: 'Invalid token.' 
    });
  }
};

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required.' 
      });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied. Admin privileges required.' 
      });
    }

    next();

  } catch (error) {
    console.error('Admin check error:', error);
    return res.status(500).json({ 
      error: 'Internal server error during authorization.' 
    });
  }
};

// Middleware to check if user is admin or moderator
const isAdminOrModerator = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required.' 
      });
    }

    if (!['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied. Admin or moderator privileges required.' 
      });
    }

    next();

  } catch (error) {
    console.error('Admin/Moderator check error:', error);
    return res.status(500).json({ 
      error: 'Internal server error during authorization.' 
    });
  }
};

// Middleware to check specific permissions
const hasPermission = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required.' 
        });
      }

      // Define role-based permissions
      const rolePermissions = {
        user: ['read:own-profile', 'update:own-profile', 'create:registration', 'read:events'],
        moderator: [
          'read:own-profile', 'update:own-profile', 'create:registration', 'read:events',
          'read:registrations', 'update:registrations', 'create:events', 'update:events',
          'read:contacts', 'update:contacts'
        ],
        admin: [
          'read:own-profile', 'update:own-profile', 'create:registration', 'read:events',
          'read:registrations', 'update:registrations', 'create:events', 'update:events', 'delete:events',
          'read:contacts', 'update:contacts', 'delete:contacts',
          'read:users', 'update:users', 'delete:users',
          'create:notifications', 'read:analytics', 'manage:system'
        ]
      };

      const userPermissions = rolePermissions[req.user.role] || [];
      
      // Check if user has all required permissions
      const hasAllPermissions = requiredPermissions.every(permission => 
        userPermissions.includes(permission)
      );

      if (!hasAllPermissions) {
        return res.status(403).json({ 
          error: 'Access denied. Insufficient permissions.',
          required: requiredPermissions,
          available: userPermissions
        });
      }

      next();

    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ 
        error: 'Internal server error during permission check.' 
      });
    }
  };
};

// Middleware to log admin actions
const logAdminAction = (action) => {
  return async (req, res, next) => {
    try {
      // Store original res.json to intercept response
      const originalJson = res.json;
      
      res.json = function(data) {
        // Log the admin action
        console.log(`[ADMIN ACTION] ${new Date().toISOString()} - User: ${req.user?.email} (${req.user?.role}) - Action: ${action} - IP: ${req.ip} - Success: ${res.statusCode < 400}`);
        
        // You can save this to a dedicated AdminLog collection
        // const AdminLog = require('../models/AdminLogSchema');
        // AdminLog.create({
        //   userId: req.user._id,
        //   action,
        //   ipAddress: req.ip,
        //   userAgent: req.get('User-Agent'),
        //   success: res.statusCode < 400,
        //   responseStatus: res.statusCode,
        //   timestamp: new Date()
        // });
        
        // Call original json method
        originalJson.call(this, data);
      };

      next();

    } catch (error) {
      console.error('Admin logging error:', error);
      next(); // Continue even if logging fails
    }
  };
};

// Middleware to rate limit admin actions
const adminRateLimit = () => {
  const attempts = new Map();
  const WINDOW_SIZE = 15 * 60 * 1000; // 15 minutes
  const MAX_ATTEMPTS = 100; // Max 100 admin actions per window

  return (req, res, next) => {
    const key = `${req.user?.id}-${req.ip}`;
    const now = Date.now();
    
    // Clean old entries
    attempts.forEach((value, k) => {
      if (now - value.timestamp > WINDOW_SIZE) {
        attempts.delete(k);
      }
    });

    const userAttempts = attempts.get(key) || { count: 0, timestamp: now };
    
    if (now - userAttempts.timestamp > WINDOW_SIZE) {
      // Reset counter for new window
      userAttempts.count = 1;
      userAttempts.timestamp = now;
    } else {
      userAttempts.count++;
    }

    attempts.set(key, userAttempts);

    if (userAttempts.count > MAX_ATTEMPTS) {
      return res.status(429).json({
        error: 'Too many admin actions. Please try again later.',
        retryAfter: Math.ceil((WINDOW_SIZE - (now - userAttempts.timestamp)) / 1000)
      });
    }

    next();
  };
};

// Middleware to validate request ownership
const validateOwnership = (resourceModel, resourceIdParam = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[resourceIdParam];
      const resource = await resourceModel.findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({ 
          error: 'Resource not found.' 
        });
      }

      // Admins can access anything
      if (req.user.role === 'admin') {
        req.resource = resource;
        return next();
      }

      // Check if user owns the resource
      const ownerId = resource.userId || resource.createdBy || resource.user;
      if (ownerId && ownerId.toString() === req.user._id.toString()) {
        req.resource = resource;
        return next();
      }

      return res.status(403).json({ 
        error: 'Access denied. You can only access your own resources.' 
      });

    } catch (error) {
      console.error('Ownership validation error:', error);
      return res.status(500).json({ 
        error: 'Internal server error during ownership validation.' 
      });
    }
  };
};

module.exports = {
  isAuthenticated,
  isAdmin,
  isAdminOrModerator,
  hasPermission,
  logAdminAction,
  adminRateLimit,
  validateOwnership
};