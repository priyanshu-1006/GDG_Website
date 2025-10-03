const express = require("express");
const router = express.Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");
const { authMiddleware } = require("../middlewares/authMiddleware");
const User = require("../models/User");

// JWT token generation function
const generateJWT = (user) => {
  return jwt.sign(
    { 
      userId: user._id, 
      email: user.email,
      role: user.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// User profile route
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('-password')
      .populate('registeredEvents', 'title eventDate venue')
      .populate('rsvpEvents', 'title eventDate venue');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth?error=oauth_failed` }),
  (req, res) => {
    try {
      const token = generateJWT(req.user);
      // Redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}&provider=google`);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/auth?error=token_generation_failed`);
    }
  }
);

// GitHub OAuth
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get(
  '/github/callback',
  passport.authenticate('github', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth?error=oauth_failed` }),
  (req, res) => {
    try {
      const token = generateJWT(req.user);
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}&provider=github`);
    } catch (error) {
      console.error('GitHub OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/auth?error=token_generation_failed`);
    }
  }
);

// Twitter OAuth
router.get('/twitter', passport.authenticate('twitter'));
router.get(
  '/twitter/callback',
  passport.authenticate('twitter', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth?error=oauth_failed` }),
  (req, res) => {
    try {
      const token = generateJWT(req.user);
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}&provider=twitter`);
    } catch (error) {
      console.error('Twitter OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/auth?error=token_generation_failed`);
    }
  }
);
