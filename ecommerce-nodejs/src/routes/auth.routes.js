const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { defineModels } = require("../models");
const { authenticate } = require("../middleware/auth");
const { 
  validateRegister, 
  validateLogin, 
  validateChangePassword,
  validateUpdateProfile 
} = require("../middleware/validation");

const router = express.Router();

const { User } = defineModels();

router.post("/register", validateRegister, async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({
        message: "Validation failed",
        errors: [
          { field: "email", message: "Email đã được sử dụng", value: email }
        ]
      });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hash,
      phone,
      address,
    });
    return res
      .status(201)
      .json({ user_id: user.user_id, name: user.name, email: user.email });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });
    const secret = process.env.JWT_SECRET || "dev_secret_change_me";
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role, email: user.email },
      secret,
      { expiresIn: "7d" }
    );
    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

// Stateless logout (client should delete token)
router.post("/logout", (req, res) => {
  return res.json({ message: "Logged out" });
});

router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.user_id, {
      attributes: [
        "user_id",
        "name",
        "email",
        "phone",
        "address",
        "role",
        "createdAt",
      ],
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

// Change password
router.post("/change-password", authenticate, validateChangePassword, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const user = await User.findByPk(req.user.user_id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const ok = await bcrypt.compare(current_password, user.password);
    if (!ok)
      return res.status(401).json({ message: "Current password incorrect" });
    const hash = await bcrypt.hash(new_password, 10);
    user.password = hash;
    await user.save();
    return res.json({ message: "Password updated" });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

// Helpers to parse and stringify favourite_product
function parseFavorites(str) {
  if (!str) return [];
  try {
    const arr = JSON.parse(str);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}
function stringifyFavorites(arr) {
  try {
    return JSON.stringify(
      Array.from(
        new Set(arr.map((n) => Number(n)).filter((n) => Number.isFinite(n)))
      )
    );
  } catch {
    return "[]";
  }
}

// Get current user's favorite product ids
router.get("/favorites", authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.user_id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const favs = parseFavorites(user.favourite_product);
    return res.json({ favorites: favs });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

// Toggle favorite product id
router.post("/favorites/toggle", authenticate, async (req, res) => {
  try {
    const { product_id } = req.body;
    if (!product_id)
      return res.status(400).json({ message: "product_id required" });
    const user = await User.findByPk(req.user.user_id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const favs = parseFavorites(user.favourite_product);
    const pid = Number(product_id);
    const idx = favs.indexOf(pid);
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.push(pid);
    }
    user.favourite_product = stringifyFavorites(favs);
    await user.save();
    return res.json({ favorites: favs });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
