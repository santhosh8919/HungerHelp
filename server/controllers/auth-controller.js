const bcrypt = require("bcryptjs");
const User = require("../models/user-model");
const isAdminEmail = require("../utils/is-admin-email");

const home = (req, res) => {
  res.status(200).json({ message: "HungerHelp API is ready." });
};

const register = async (req, res) => {
  try {
    const { username, email, phone, password, address, role: requestedRole } = req.body;
    const normalizedEmail = email.toLowerCase();
    if (isAdminEmail(normalizedEmail)) {
      return res.status(403).json({ message: "Admin accounts must be provisioned by an administrator." });
    }
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const user = await User.create({
      username,
      email: normalizedEmail,
      phone,
      password,
      address,
      role: requestedRole,
    });

    return res.status(201).json({
      message: "Registration successful.",
      token: await user.generateToken(),
      userId: user._id.toString(),
      username: user.username,
      role: user.role,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Registration failed:", error);
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (!/^\$2[aby]\$/.test(user.password)) {
      user.password = await bcrypt.hash(password, 12);
      await user.save();
    }

    if (user.role === "admin" && !isAdminEmail(user.email)) {
      return res.status(403).json({ message: "This admin account is not currently authorized." });
    }
    const role = user.role;
    return res.status(200).json({
      message: "Welcome back.",
      token: await user.generateToken(role),
      userId: user._id.toString(),
      username: user.username,
      role,
    });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
};

module.exports = { home, register, login };
