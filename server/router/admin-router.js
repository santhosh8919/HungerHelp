const express = require("express");
const adminControllers = require("../controllers/admin-controller");
const { authenticate, requireRole } = require("../middlewares/auth-middleware");
const validate = require("../middlewares/validate-middleware");
const donationSchema = require("../validators/donation-validator");
const adminDonationSchema = require("../validators/admin-donation-validator");

const router = express.Router();

router.use(authenticate, requireRole("admin"));
router.get("/donations", adminControllers.listAll);
router.post("/donations", validate(adminDonationSchema), adminControllers.createDonation);
router.put("/donations/:id", validate(donationSchema), adminControllers.updateDonation);
router.delete("/donations/:id", adminControllers.moderateDonation);
router.patch("/donations/:id/remove", adminControllers.moderateDonation);

module.exports = router;
