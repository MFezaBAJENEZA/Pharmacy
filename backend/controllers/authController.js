const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const axios = require("axios");

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Helper to send Styled OTP Email
const sendOTPEmail = async (email, otp, subject, title, message) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        .container { font-family: 'Inter', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #f8fafc; color: #1e293b; border-radius: 12px; }
        .header { text-align: center; margin-bottom: 40px; }
        .logo { font-size: 28px; font-weight: 800; color: #10b981; text-decoration: none; letter-spacing: -1px; }
        .card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid #e2e8f0; }
        .title { font-size: 24px; font-weight: 700; margin-bottom: 16px; color: #0f172a; text-align: center; }
        .message { font-size: 16px; line-height: 24px; color: #64748b; margin-bottom: 32px; text-align: center; }
        .otp-container { background: #ecfdf5; border: 2px dashed #10b981; padding: 24px; border-radius: 12px; text-align: center; margin-bottom: 32px; }
        .otp-code { font-size: 42px; font-weight: 800; letter-spacing: 8px; color: #059669; margin: 0; }
        .footer { text-align: center; margin-top: 32px; font-size: 14px; color: #94a3b8; line-height: 20px; }
        .warning { font-size: 12px; color: #94a3b8; margin-top: 24px; font-style: italic; }
      </style>
    </head>
    <body style="margin:0; padding: 20px;">
      <div class="container">
        <div class="header">
          <a href="#" class="logo">PHARMACY.rw</a>
        </div>
        <div class="card">
          <h1 class="title">${title}</h1>
          <p class="message">${message}</p>
          <div class="otp-container">
            <h2 class="otp-code">${otp}</h2>
          </div>
          <p class="message" style="margin-bottom: 0;">This code is valid for <strong>10 minutes</strong>. Do not share this code with anyone.</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 Pharmacy Network Rwanda. All rights reserved.</p>
          <p>Licensed Pharmaceutical Network &bull; Global Med Alliance</p>
          <p class="warning">If you did not request this code, please ignore this email or contact security.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return transporter.sendMail({
    from: `"Pharmacy Support" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: subject,
    html: htmlContent,
  });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "customer",
      isActive: true,
      isVerified: false,
      otp,
      otpExpires: Date.now() + 10 * 60 * 1000 // 10 minutes
    });

    await sendOTPEmail(
      email,
      otp,
      "Verify your Pharmacy Account",
      "Welcome aboard!",
      "Thank you for choosing our platform. Please use the verification code below to activate your account."
    );

    res.status(201).json({ message: "OTP sent to email. Please verify.", email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email, otp, otpExpires: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ message: "Invalid or expired OTP" });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ message: "Verified successfully", token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: "Verification failed" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    if (!user.isActive) return res.status(403).json({ message: "Account deactivated" });
    if (!user.isVerified) return res.status(401).json({ message: "Email not verified", email });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    // MFA FLOW: Generate and send OTP for login verification
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    await sendOTPEmail(
      email,
      otp,
      "Login Verification",
      "Device Verification",
      "You are attempting to log in. Please use the verification code below to authorize this session."
    );

    // Return specific status to trigger OTP screen on frontend
    res.json({ requireOTP: true, email, message: "Verification code sent to email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.resendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    await sendOTPEmail(
      email,
      otp,
      "New Verification Code",
      "Verification Update",
      "As requested, here is your updated verification code for secure access."
    );

    res.json({ message: "New OTP sent to email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to resend OTP" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    await sendOTPEmail(
      email,
      otp,
      "Password Reset Request",
      "Reset Security",
      "A password reset was requested for your account. Use the code below to proceed with changing your password."
    );

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email, otp, otpExpires: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ message: "Invalid or expired OTP" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to reset password" });
  }
};
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client();

exports.googleLogin = async (req, res) => {
  try {
    const { accessToken } = req.body;

    // 1. Fetch user info from Google using the access_token
    const googleUserRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const { email, name, sub: googleId } = googleUserRes.data;

    if (!email) {
      return res.status(400).json({ message: "Google account does not provide email" });
    }

    // 2. Find or Create user
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user if not exists
      user = await User.create({
        name,
        email,
        password: await bcrypt.hash(Math.random().toString(36), 10), // Random password for social login
        role: "customer",
        isActive: true,
        isVerified: true, // Google emails are pre-verified
      });
    }

    // 2. Generate Platform JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      message: "Google Login Successful"
    });

  } catch (err) {
    console.error("Google Login Error:", err);
    res.status(401).json({ message: "Google Authentication Failed" });
  }
};
