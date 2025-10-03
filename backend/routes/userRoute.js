const express = require("express");
const { registerUser, loginUser, getUserProfile } = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware.js");
const { createContact, getAllContacts, updateContactStatus } = require("../controllers/CreateContact.js")
const { registerForEvent } = require("../controllers/RegisterEvent.js");
const router = express.Router();
const passport = require("passport");
const { oauthCallback } = require("../controllers/authController");


router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);

// Contact routes
router.post('/contact', createContact);
router.get('/contacts', protect, getAllContacts); // Admin only - add admin middleware later
router.put('/contacts/:contactId', protect, updateContactStatus); // Admin only
 
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  const JWT_SECRET = process.env.JWT_SECRET || "ilovenobody";
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth?error=oauth_failed` }),
  (req, res) => {
    try {
      const token = generateToken(req.user._id);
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
      const token = generateToken(req.user._id);
      // Redirect to frontend with token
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
      const token = generateToken(req.user._id);
      // Redirect to frontend with token
      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}&provider=twitter`);
    } catch (error) {
      console.error('Twitter OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/auth?error=token_generation_failed`);
    }
  }
);

module.exports = router;
