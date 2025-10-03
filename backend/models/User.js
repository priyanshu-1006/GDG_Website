const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      minlength: 6,
      select: false // Don't return password by default
    },
    profilePhoto: {
      type: String,
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'moderator'],
      default: 'user'
    },
    emailVerified: {
      type: Boolean,
      default: false
    },
    lastLoginAt: {
      type: Date
    },
    // OAuth provider IDs
    googleId: {
      type: String,
      sparse: true
    },
    githubId: {
      type: String,
      sparse: true
    },
    twitterId: {
      type: String,
      sparse: true
    },
    // Additional profile information
    leetcodeUsername: {
      type: String,
      trim: true
    },
    codechefUsername: {
      type: String,
      trim: true
    },
    githubUsername: {
      type: String,
      trim: true
    },
    linkedinProfile: {
      type: String,
      trim: true
    },
    bio: {
      type: String,
      maxlength: 500,
      trim: true
    },
    skills: [{
      type: String,
      trim: true
    }],
    // Preferences
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'auto'],
        default: 'auto'
      },
      notifications: {
        email: { type: Boolean, default: true },
        browser: { type: Boolean, default: true }
      }
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Compound indexes for OAuth providers
userSchema.index({ googleId: 1 }, { sparse: true });
userSchema.index({ githubId: 1 }, { sparse: true });
userSchema.index({ twitterId: 1 }, { sparse: true });
userSchema.index({ email: 1 }, { unique: true });

// Method to match passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// Hash password before saving (if password is being updated)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  // Only hash if password exists (OAuth users might not have passwords)
  if (this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

// Update last login time
userSchema.methods.updateLastLogin = function() {
  this.lastLoginAt = new Date();
  return this.save();
};

// Check if user has OAuth provider linked
userSchema.methods.hasOAuthProvider = function() {
  return !!(this.googleId || this.githubId || this.twitterId);
};

module.exports = mongoose.model("User", userSchema);
