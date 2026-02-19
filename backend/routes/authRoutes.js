const express = require("express");
const router = express.Router();
const {
  register,
  login,
  forgotPassword,
  resetPassword,
} = require("../controllers/authControllers");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.post("/register", register);
router.post("/login", login);
// router.post("/forgot-password", forgotPassword);
// router.put("/reset-password/:token", resetPassword);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected Route
router.get("/profile", protect, (req, res) => {
  res.json(req.user);
});

// Admin Only Route
router.get("/admin", protect, authorizeRoles("admin"), (req, res) => {
  res.json({ message: "Welcome Admin" });
});

module.exports = router;
