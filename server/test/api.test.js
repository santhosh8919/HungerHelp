const assert = require("node:assert/strict");
const { test } = require("node:test");
const jwt = require("jsonwebtoken");
const { authenticate, requireRole } = require("../middlewares/auth-middleware");
const signupSchema = require("../validators/auth-validator");
const donationSchema = require("../validators/donation-validator");
const adminDonationSchema = require("../validators/admin-donation-validator");
const User = require("../models/user-model");
const bootstrapAdmin = require("../utils/bootstrap-admin");

process.env.JWT_SECRET_KEY = "hungerhelp-test-signing-key";

const responseRecorder = () => ({
  statusCode: null,
  payload: null,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(payload) {
    this.payload = payload;
    return this;
  },
});

test("auth middleware rejects requests without a bearer token", () => {
  const res = responseRecorder();
  let nextCalled = false;

  authenticate({ headers: {} }, res, () => {
    nextCalled = true;
  });

  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});

test("auth middleware attaches role claims from a valid token", () => {
  const token = jwt.sign({ userId: "user-1", role: "receiver" }, process.env.JWT_SECRET_KEY);
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = responseRecorder();
  let nextCalled = false;

  authenticate(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.userId, "user-1");
  assert.equal(req.user.role, "receiver");
});

test("role middleware blocks the wrong account type", () => {
  const res = responseRecorder();
  requireRole("donor")({ user: { role: "receiver" } }, res, () => {});

  assert.equal(res.statusCode, 403);
});

test("admin role is limited to emails in the configured allowlist", () => {
  process.env.ADMIN_EMAILS = "moderator@example.com";
  const allowedRes = responseRecorder();
  let allowedNextCalled = false;
  requireRole("admin")(
    { user: { role: "admin", email: "MODERATOR@example.com" } },
    allowedRes,
    () => { allowedNextCalled = true; }
  );

  assert.equal(allowedNextCalled, true);

  const deniedRes = responseRecorder();
  requireRole("admin")(
    { user: { role: "admin", email: "other@example.com" } },
    deniedRes,
    () => {}
  );
  assert.equal(deniedRes.statusCode, 403);
});

test("admin bootstrap requires the email allowlist and a strong password", async () => {
  const originalValues = {
    ADMIN_EMAILS: process.env.ADMIN_EMAILS,
    ADMIN_BOOTSTRAP_EMAIL: process.env.ADMIN_BOOTSTRAP_EMAIL,
    ADMIN_BOOTSTRAP_PASSWORD: process.env.ADMIN_BOOTSTRAP_PASSWORD,
  };
  try {
    process.env.ADMIN_EMAILS = "";
    process.env.ADMIN_BOOTSTRAP_EMAIL = "moderator@example.com";
    process.env.ADMIN_BOOTSTRAP_PASSWORD = "a-long-bootstrap-password";
    await assert.rejects(bootstrapAdmin(), /must also be listed in ADMIN_EMAILS/);

    process.env.ADMIN_EMAILS = "moderator@example.com";
    process.env.ADMIN_BOOTSTRAP_PASSWORD = "short";
    await assert.rejects(bootstrapAdmin(), /at least 12 characters/);
  } finally {
    for (const [key, value] of Object.entries(originalValues)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
});

test("admin user records do not require donor phone and address fields", () => {
  const user = new User({
    username: "Moderator",
    email: "moderator@example.com",
    password: "a-long-bootstrap-password",
    role: "admin",
  });

  assert.equal(user.validateSync(), undefined);
});

test("registration only accepts donor or receiver roles and strong passwords", () => {
  const valid = {
    username: "Ava Morgan",
    email: "ava@example.com",
    phone: "1234567890",
    password: "sharefood123",
    address: "Central neighborhood",
    role: "DONOR",
  };

  assert.equal(signupSchema.safeParse(valid).success, true);
  assert.equal(signupSchema.safeParse({ ...valid, role: "admin" }).success, false);
  assert.equal(signupSchema.safeParse({ ...valid, password: "short" }).success, false);
});

test("donation validation requires positive quantities and a scheduled pickup window", () => {
  const pickupDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const valid = {
    organization: "Community Kitchen",
    foodType: "Fresh vegetables",
    foodQuantity: "12",
    address: "14 Garden Road",
    contactNumber: "1234567890",
    pickupDate,
    pickupWindow: "afternoon",
  };

  assert.equal(donationSchema.safeParse(valid).success, true);
  assert.equal(donationSchema.safeParse({ ...valid, foodQuantity: 0 }).success, false);
  assert.equal(donationSchema.safeParse({ ...valid, pickupDate: "tomorrow" }).success, false);
  assert.equal(donationSchema.safeParse({ ...valid, pickupWindow: "overnight" }).success, false);
  assert.equal(donationSchema.safeParse({ ...valid, pickupWindow: undefined }).success, false);
  assert.equal(adminDonationSchema.safeParse({ ...valid, donorEmail: "donor@example.com" }).success, true);
  assert.equal(adminDonationSchema.safeParse(valid).success, false);
});
