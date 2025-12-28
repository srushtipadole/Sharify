import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// 🟢 Register (for donor / ngo / volunteer / receiver)
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role || "donor", // ✅ default role
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🔐 Login (common for all roles)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 👷 Volunteers list (used by NGO to assign tasks)
export const getVolunteers = async (req, res) => {
  try {
    const volunteers = await User.find({ role: "volunteer" }).select(
      "-password"
    );
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🧍 Receivers list (🆕 used by NGO to assign donation recipients)
export const getReceivers = async (req, res) => {
  try {
    const receivers = await User.find({ role: "receiver" }).select("-password");
    res.json(receivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
