import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Generate token
const generateToken = (id, expiresIn) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn });
};

// Register
export const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const user = new User({ name, email, password, role });
    await user.save();
    res.json({ message: "User registered ✅" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    const accessToken = generateToken(user._id, "1h");
    const refreshToken = generateToken(user._id, "7d");

    res.cookie("accessToken", accessToken, {
      httpOnly: true, sameSite: "strict", maxAge: 60 * 60 * 1000
    });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true, sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ message: "Login successful ✅" });
  } else {
    res.status(401).json({ message: "Invalid credentials ❌" });
  }
};

// Refresh token
export const refreshAccessToken = (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) return res.status(401).json({ message: "No refresh token" });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const newAccessToken = generateToken(decoded.id, "1h");

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true, sameSite: "strict", maxAge: 60 * 60 * 1000
    });

    res.json({ message: "Access token refreshed ✅" });
  } catch (err) {
    res.status(403).json({ message: "Invalid refresh token ❌" });
  }
};

// Logout
export const logoutUser = (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out 🚪" });
};

// Profile
export const getProfile = (req, res) => {
  res.json({ message: `Hello ${req.user.name}, this is your profile.` });
};

// Admin dashboard
export const adminDashboard = (req, res) => {
  res.json({ message: `Welcome Admin ${req.user.name} 🎉` });
};
