const express = require("express");
const notificationControllers = require("../controllers/notification-controller");
const { authenticate } = require("../middlewares/auth-middleware");

const router = express.Router();

router.use(authenticate);
router.get("/", notificationControllers.listMine);
router.patch("/:id/read", notificationControllers.markRead);

module.exports = router;
