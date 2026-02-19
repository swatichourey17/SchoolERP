const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

// Generate Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  // 🔴 Check required fields
  if (!name || !email || !password || !role) {
    return res.status(400).json({
      message: "All fields including role are required",
    });
  }

  // 🔴 Password Validation
  // Minimum 6 characters & at least 1 special character
  const passwordRegex = /^(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{6,}$/;

  if (!passwordRegex.test(password)) {
    return res.status(400).json({
      message:
        "Password must be at least 6 characters and contain at least one special character",
    });
  }

  // 🔴 Prevent invalid role values
  const allowedRoles = ["user", "admin"];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      message: "Invalid role selected",
    });
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id),
  });
};

// LOGIN

// LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  const token = generateToken(user._id);

  res.json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

// FORGOT PASSWORD

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  // Max resend limit
  if (user.otpResendCount >= 3) {
    return res
      .status(400)
      .json({ message: "Maximum OTP resend limit reached" });
  }

  //  Cooldown 1 minute
  if (user.otpLastSent && Date.now() - user.otpLastSent.getTime() < 60 * 1000) {
    return res
      .status(400)
      .json({ message: "Please wait 1 minute before resending OTP" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  user.resetOTP = otp;
  user.resetOTPExpire = Date.now() + 5 * 60 * 1000;
  user.otpAttempts = 0;
  user.otpResendCount += 1;
  user.otpLastSent = new Date();

  await user.save();

  await sendEmail(user.email, "Password Reset OTP", `Your OTP is: ${otp}`);

  res.json({ message: "OTP sent successfully" });
};

// RESET PASSWORD
// exports.resetPassword = async (req, res) => {
//   const user = await User.findOne({
//     resetPasswordToken: req.params.token,
//     resetPasswordExpire: { $gt: Date.now() },
//   });

//   if (!user)
//     return res.status(400).json({ message: "Token invalid or expired" });

//   user.password = await bcrypt.hash(req.body.password, 10);
//   user.resetPasswordToken = undefined;
//   user.resetPasswordExpire = undefined;

//   await user.save();

//   res.json({ message: "Password reset successful" });
// };

exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ message: "User not found" });

  // ✅ Max OTP attempts check
  if (user.otpAttempts >= 5) {
    return res.status(400).json({
      message: "Maximum OTP attempts exceeded",
    });
  }

  // ✅ OTP validity check
  if (user.resetOTP !== otp || user.resetOTPExpire < Date.now()) {
    user.otpAttempts += 1;
    await user.save();

    return res.status(400).json({
      message: "Invalid or expired OTP",
    });
  }

  // ✅ NEW PASSWORD SAME AS OLD CHECK
  const isSamePassword = await bcrypt.compare(newPassword, user.password);

  if (isSamePassword) {
    return res.status(400).json({
      message: "New password cannot be same as old password",
    });
  }

  // ✅ Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;
  user.resetOTP = undefined;
  user.resetOTPExpire = undefined;
  user.otpAttempts = 0;
  user.otpResendCount = 0;
  user.otpLastSent = undefined;

  await user.save();

  res.json({ message: "Password reset successful" });
};
