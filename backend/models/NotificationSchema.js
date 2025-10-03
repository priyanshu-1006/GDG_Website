const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  type: {
    type: String,
    enum: ['info', 'success', 'warning', 'error', 'announcement'],
    default: 'info'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  targetAudience: {
    type: String,
    enum: ['all', 'users', 'admins', 'event-participants', 'specific-users'],
    default: 'all'
  },
  targetUserIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  targetEventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isGlobal: {
    type: Boolean,
    default: false
  },
  actionUrl: {
    type: String,
    trim: true
  },
  actionText: {
    type: String,
    trim: true,
    maxlength: [50, 'Action text cannot exceed 50 characters']
  },
  expiresAt: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value > new Date();
      },
      message: 'Expiry date must be in the future'
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Delivery tracking
  sentCount: {
    type: Number,
    default: 0
  },
  deliveredCount: {
    type: Number,
    default: 0
  },
  readCount: {
    type: Number,
    default: 0
  },
  clickCount: {
    type: Number,
    default: 0
  },
  // Delivery methods
  channels: {
    email: {
      enabled: { type: Boolean, default: false },
      sent: { type: Boolean, default: false },
      sentAt: { type: Date }
    },
    push: {
      enabled: { type: Boolean, default: false },
      sent: { type: Boolean, default: false },
      sentAt: { type: Date }
    },
    inApp: {
      enabled: { type: Boolean, default: true },
      sent: { type: Boolean, default: false },
      sentAt: { type: Date }
    }
  }
}, {
  timestamps: true
});

// User-specific notification read status
const UserNotificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notificationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notification',
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  isClicked: {
    type: Boolean,
    default: false
  },
  clickedAt: {
    type: Date
  },
  isDismissed: {
    type: Boolean,
    default: false
  },
  dismissedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
NotificationSchema.index({ targetAudience: 1, isActive: 1 });
NotificationSchema.index({ expiresAt: 1 });
NotificationSchema.index({ createdBy: 1 });
NotificationSchema.index({ type: 1, priority: 1 });
NotificationSchema.index({ createdAt: -1 });

UserNotificationSchema.index({ userId: 1, isRead: 1 });
UserNotificationSchema.index({ notificationId: 1 });
UserNotificationSchema.index({ userId: 1, createdAt: -1 });

// Virtual for expired status
NotificationSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt <= new Date();
});

// Virtual for effective status
NotificationSchema.virtual('isEffective').get(function() {
  return this.isActive && !this.isExpired;
});

// Methods
NotificationSchema.methods.markAsRead = function(userId) {
  return mongoose.model('UserNotification').findOneAndUpdate(
    { userId, notificationId: this._id },
    { 
      isRead: true, 
      readAt: new Date() 
    },
    { 
      upsert: true, 
      new: true 
    }
  );
};

NotificationSchema.methods.markAsClicked = function(userId) {
  return mongoose.model('UserNotification').findOneAndUpdate(
    { userId, notificationId: this._id },
    { 
      isClicked: true, 
      clickedAt: new Date() 
    },
    { 
      upsert: true, 
      new: true 
    }
  );
};

NotificationSchema.methods.incrementReadCount = function() {
  this.readCount += 1;
  return this.save();
};

NotificationSchema.methods.incrementClickCount = function() {
  this.clickCount += 1;
  return this.save();
};

// Static methods
NotificationSchema.statics.getActiveForUser = function(userId, limit = 20) {
  return this.aggregate([
    {
      $match: {
        isActive: true,
        $or: [
          { expiresAt: { $exists: false } },
          { expiresAt: { $gt: new Date() } }
        ],
        $or: [
          { targetAudience: 'all' },
          { targetAudience: 'users' },
          { targetUserIds: userId }
        ]
      }
    },
    {
      $lookup: {
        from: 'usernotifications',
        let: { notificationId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$notificationId', '$$notificationId'] },
                  { $eq: ['$userId', mongoose.Types.ObjectId(userId)] }
                ]
              }
            }
          }
        ],
        as: 'userStatus'
      }
    },
    {
      $addFields: {
        isRead: {
          $cond: {
            if: { $gt: [{ $size: '$userStatus' }, 0] },
            then: { $arrayElemAt: ['$userStatus.isRead', 0] },
            else: false
          }
        },
        isDismissed: {
          $cond: {
            if: { $gt: [{ $size: '$userStatus' }, 0] },
            then: { $arrayElemAt: ['$userStatus.isDismissed', 0] },
            else: false
          }
        }
      }
    },
    {
      $match: {
        isDismissed: { $ne: true }
      }
    },
    {
      $sort: { priority: -1, createdAt: -1 }
    },
    {
      $limit: limit
    },
    {
      $project: {
        userStatus: 0
      }
    }
  ]);
};

// TTL index for expired notifications
NotificationSchema.index(
  { expiresAt: 1 }, 
  { 
    expireAfterSeconds: 0,
    partialFilterExpression: { expiresAt: { $exists: true } }
  }
);

// JSON transform
NotificationSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

UserNotificationSchema.set('toJSON', {
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

const Notification = mongoose.model('Notification', NotificationSchema);
const UserNotification = mongoose.model('UserNotification', UserNotificationSchema);

module.exports = { Notification, UserNotification };