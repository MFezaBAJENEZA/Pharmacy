const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authController = require("../controllers/authController");

// Registration
router.post("/register", authController.register);

// Email/Password login
router.post("/login", authController.login);

// Verify OTP
router.post("/verify-otp", authController.verifyOTP);

// Reset Password
router.post("/reset-password", authController.resetPassword);

// Resend OTP
router.post("/resend-otp", authController.resendOTP);

// Google login
router.post("/google-login", async (req, res) => {
  try {
    const { credential, role } = req.body; // Allow role selection on first Google signup
    const { OAuth2Client } = require("google-auth-library");
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { email, name, sub: googleId } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      user = new User({
        name,
        email,
        password: googleId,
        role: role || "customer",
        isActive: true,
        isVerified: true // Google users are verified by default
      });
      await user.save();
    }

    if (!user.isActive) return res.status(403).json({ message: "Account deactivated" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ message: "Google login successful", token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Google login failed" });
  }
});

// GOOGLE LOGIN
router.post("/google", authController.googleLogin);

module.exports = router;
