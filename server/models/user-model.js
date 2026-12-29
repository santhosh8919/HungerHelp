const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required() {
      return this.role !== "admin";
    },
    trim: true,
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
  address: {
    type: String,
    required() {
      return this.role !== "admin";
    },
    trim: true,
  },
  role: {
    type: String,
    required: true,
    enum: ["donor", "receiver", "admin"],
  },
});

userSchema.pre("save", async function () {
  if (this.isModified("password") && !/^\$2[aby]\$/.test(this.password)) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.generateToken = async function (role = this.role) {
  if (!process.env.JWT_SECRET_KEY) {
    throw new Error("JWT_SECRET_KEY must be configured");
  }
  return jwt.sign(
    {
      userId: this._id.toString(),
      email: this.email,
      role,
    },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "30d" }
  );
};

userSchema.methods.comparePassword = async function (password) {
  if (/^\$2[aby]\$/.test(this.password)) {
    return bcrypt.compare(password, this.password);
  }
  return password === this.password;
};

const User = mongoose.model("USER", userSchema);

module.exports = User;