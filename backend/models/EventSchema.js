const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Event date must be in the future'
    }
  },
  time: {
    type: String,
    required: true,
    default: '10:00',
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide a valid time in HH:MM format']
  },
  venue: {
    type: String,
    required: [true, 'Event venue is required'],
    trim: true,
    maxlength: [200, 'Venue cannot exceed 200 characters']
  },
  capacity: {
    type: Number,
    default: 100,
    min: [1, 'Capacity must be at least 1'],
    max: [10000, 'Capacity cannot exceed 10000']
  },
  registrationDeadline: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value <= this.date;
      },
      message: 'Registration deadline must be before or on event date'
    }
  },
  eventType: {
    type: String,
    enum: ['workshop', 'seminar', 'hackathon', 'meetup', 'conference', 'webinar', 'other'],
    default: 'workshop'
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
    default: 'draft'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  speakers: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    bio: {
      type: String,
      trim: true
    },
    image: {
      type: String,
      trim: true
    },
    linkedin: {
      type: String,
      trim: true
    },
    twitter: {
      type: String,
      trim: true
    }
  }],
  agenda: [{
    time: {
      type: String,
      required: true
    },
    topic: {
      type: String,
      required: true,
      trim: true
    },
    speaker: {
      type: String,
      trim: true
    },
    duration: {
      type: Number, // in minutes
      default: 30
    }
  }],
  requirements: {
    type: String,
    trim: true,
    maxlength: [1000, 'Requirements cannot exceed 1000 characters']
  },
  resources: [{
    title: {
      type: String,
      required: true,
      trim: true
    },
    url: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['slides', 'code', 'video', 'documentation', 'other'],
      default: 'other'
    }
  }],
  image: {
    type: String,
    trim: true
  },
  registrationUrl: {
    type: String,
    trim: true
  },
  meetingLink: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR',
    enum: ['INR', 'USD', 'EUR']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Analytics
  views: {
    type: Number,
    default: 0
  },
  registrationCount: {
    type: Number,
    default: 0
  },
  attendanceCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better performance
EventSchema.index({ date: 1, status: 1 });
EventSchema.index({ eventType: 1, status: 1 });
EventSchema.index({ tags: 1 });
EventSchema.index({ createdBy: 1 });
EventSchema.index({ title: 'text', description: 'text' });

// Virtual for registration status
EventSchema.virtual('isRegistrationOpen').get(function() {
  const now = new Date();
  return this.status === 'published' && 
         (!this.registrationDeadline || this.registrationDeadline > now) &&
         this.date > now;
});

// Virtual for event status based on date
EventSchema.virtual('currentStatus').get(function() {
  const now = new Date();
  const eventDate = this.date;
  
  if (this.status === 'cancelled') return 'cancelled';
  if (this.status === 'draft') return 'draft';
  
  if (eventDate < now) return 'completed';
  if (eventDate.toDateString() === now.toDateString()) return 'ongoing';
  return 'upcoming';
});

// Method to increment views
EventSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to update registration count
EventSchema.methods.updateRegistrationCount = async function() {
  const Registration = mongoose.model('EventRegistration');
  this.registrationCount = await Registration.countDocuments({ 
    eventId: this._id,
    status: 'registered'
  });
  return this.save();
};

// Pre-save middleware to validate dates
EventSchema.pre('save', function(next) {
  if (this.registrationDeadline && this.registrationDeadline > this.date) {
    next(new Error('Registration deadline cannot be after event date'));
  } else {
    next();
  }
});

// JSON transform to include virtuals
EventSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Event', EventSchema);