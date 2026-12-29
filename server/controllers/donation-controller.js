const mongoose = require("mongoose");
const Donation = require("../models/donation-model");
const Notification = require("../models/notification-model");

const runTransaction = async (operation) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => operation(session));
  } finally {
    await session.endSession();
  }
};

const listAvailable = async (req, res, next) => {
  try {
    const donations = await Donation.find({
      status: "available",
      availableUntil: { $gte: new Date() },
    })
      .populate("donor", "username")
      .sort({ createdAt: -1 });
    return res.status(200).json(donations);
  } catch (error) {
    return next(error);
  }
};

const listMine = async (req, res, next) => {
  try {
    const donations = await Donation.find({ donor: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json(donations);
  } catch (error) {
    return next(error);
  }
};

const listClaimed = async (req, res, next) => {
  try {
    const donations = await Donation.find({
      claimedBy: req.user.userId,
      status: { $in: ["claimed", "collected"] },
    })
      .populate("donor", "username")
      .sort({ updatedAt: -1 });
    return res.status(200).json(donations);
  } catch (error) {
    return next(error);
  }
};

const createDonation = async (req, res, next) => {
  try {
    const donation = await Donation.create({
      ...req.body,
      donor: req.user.userId,
      pickupDate: new Date(`${req.body.pickupDate}T00:00:00.000Z`),
      availableUntil: new Date(`${req.body.pickupDate}T23:59:59.999Z`),
    });
    return res.status(201).json(donation);
  } catch (error) {
    return next(error);
  }
};

const claimDonation = async (req, res, next) => {
  let donation;
  try {
    await runTransaction(async (session) => {
      donation = await Donation.findOneAndUpdate(
        {
          _id: req.params.id,
          status: "available",
          availableUntil: { $gte: new Date() },
        },
        { $set: { status: "claimed", claimedBy: req.user.userId } },
        { new: true, runValidators: true, session }
      );

      if (donation) {
        await Notification.create([{
          recipient: donation.donor,
          donation: donation._id,
          type: "donation_claimed",
          message: `Your ${donation.foodType} donation was claimed. Pickup is scheduled for ${donation.pickupWindow || "a flexible time"}.`,
        }], { session });
      }
    });
    if (!donation) {
      return res.status(404).json({ message: "This food is no longer available." });
    }
    await donation.populate("donor", "username");
    return res.status(200).json(donation);
  } catch (error) {
    return next(error);
  }
};

const markCollected = async (req, res, next) => {
  let donation;
  try {
    await runTransaction(async (session) => {
      donation = await Donation.findOneAndUpdate(
        {
          _id: req.params.id,
          status: "claimed",
          claimedBy: req.user.userId,
        },
        { $set: { status: "collected" } },
        { new: true, session }
      );

      if (donation) {
        await Notification.create([{
          recipient: donation.donor,
          donation: donation._id,
          type: "pickup_completed",
          message: `The ${donation.foodType} donation has been picked up. Thank you for sharing!`,
        }], { session });
      }
    });
    if (!donation) {
      return res.status(404).json({ message: "This claimed donation could not be found." });
    }
    await donation.populate("donor", "username");
    return res.status(200).json(donation);
  } catch (error) {
    return next(error);
  }
};

const removeDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findOneAndUpdate({
      _id: req.params.id,
      donor: req.user.userId,
      status: "available",
    }, { $set: { status: "removed" } }, { new: true });

    if (!donation) {
      return res.status(404).json({ message: "Only your available donations can be removed." });
    }
    return res.status(200).json({ message: "Donation removed." });
  } catch (error) {
    return next(error);
  }
};

const listAll = async (req, res, next) => {
  try {
    const donations = await Donation.find()
      .populate("donor", "username email")
      .populate("claimedBy", "username email")
      .sort({ createdAt: -1 });
    return res.status(200).json(donations);
  } catch (error) {
    return next(error);
  }
};

const moderateDonation = async (req, res, next) => {
  let donation;
  try {
    await runTransaction(async (session) => {
      donation = await Donation.findOneAndUpdate(
        { _id: req.params.id, status: { $ne: "removed" } },
        { $set: { status: "removed" } },
        { new: true, session }
      );

      if (donation) {
        const recipients = [donation.donor, donation.claimedBy].filter(Boolean);
        const uniqueRecipients = [...new Set(recipients.map((recipient) => recipient.toString()))];
        if (uniqueRecipients.length > 0) {
          await Notification.create(
            uniqueRecipients.map((recipient) => ({
              recipient,
              donation: donation._id,
              type: "donation_removed",
              message: `The ${donation.foodType} listing was removed by a moderator.`,
            })),
            { session }
          );
        }
      }
    });
    if (!donation) {
      return res.status(404).json({ message: "This listing is already removed or does not exist." });
    }
    return res.status(200).json(donation);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listAvailable,
  listMine,
  listClaimed,
  createDonation,
  claimDonation,
  markCollected,
  removeDonation,
  listAll,
  moderateDonation,
};
