import express from "express";
import { registerUser, loginUser, refreshAccessToken, logoutUser, getProfile, adminDashboard } from "../controllers/userController.js";
import { protect, authorizeRoles } from "../middlewear/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/refresh-token", refreshAccessToken);
router.post("/logout", logoutUser);

router.get("/profile", protect, authorizeRoles("user", "admin"), getProfile);
router.get("/admin", protect, authorizeRoles("admin"), adminDashboard);

export default router;
