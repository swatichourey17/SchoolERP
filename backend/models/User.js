const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: {
      type: String,
    },

    resetOTP: String,
    resetOTPExpire: Date,
    otpAttempts: { type: Number, default: 0 },
    otpResendCount: { type: Number, default: 0 },
    otpLastSent: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
