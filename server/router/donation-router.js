const express = require("express");
const donationControllers = require("../controllers/donation-controller");
const { authenticate, requireRole } = require("../middlewares/auth-middleware");
const validate = require("../middlewares/validate-middleware");
const donationSchema = require("../validators/donation-validator");

const router = express.Router();

router.use(authenticate);
router.get("/", requireRole("receiver"), donationControllers.listAvailable);
router.get("/mine", requireRole("donor"), donationControllers.listMine);
router.get("/claimed", requireRole("receiver"), donationControllers.listClaimed);
router.post("/", requireRole("donor"), validate(donationSchema), donationControllers.createDonation);
router.patch("/:id/claim", requireRole("receiver"), donationControllers.claimDonation);
router.patch("/:id/collected", requireRole("receiver"), donationControllers.markCollected);
router.delete("/:id", requireRole("donor"), donationControllers.removeDonation);

module.exports = router;
