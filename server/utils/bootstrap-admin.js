const User = require("../models/user-model");
const isAdminEmail = require("./is-admin-email");

const bootstrapAdmin = async () => {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";

  if (!email && !password) {
    return;
  }
  if (!email || !password) {
    throw new Error("ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD must both be configured.");
  }
  if (!isAdminEmail(email)) {
    throw new Error("The bootstrap admin email must also be listed in ADMIN_EMAILS.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_BOOTSTRAP_PASSWORD must contain at least 12 characters.");
  }

  const existingUser = await User.findOne({ email }).select("+password");
  if (existingUser) {
    if (existingUser.role !== "admin") {
      existingUser.role = "admin";
      await existingUser.save();
    }
    return;
  }

  await User.create({
    username: (process.env.ADMIN_BOOTSTRAP_NAME || email.split("@")[0]).trim(),
    email,
    password,
    role: "admin",
  });
  console.log("Bootstrap admin account provisioned.");
};

module.exports = bootstrapAdmin;
