const Donation = require("../models/donation-model");
const User = require("../models/user-model");
const { listAll, moderateDonation } = require("./donation-controller");

const findDonor = async (email) => User.findOne({
  email: email.toLowerCase(),
  role: "donor",
}).select("_id");

const createDonation = async (req, res, next) => {
  try {
    const { donorEmail, pickupDate, ...fields } = req.body;
    const donor = await findDonor(donorEmail);
    if (!donor) {
      return res.status(404).json({ message: "No donor account was found for that email." });
    }

    const donation = await Donation.create({
      ...fields,
      donor: donor._id,
      pickupDate: new Date(`${pickupDate}T00:00:00.000Z`),
      availableUntil: new Date(`${pickupDate}T23:59:59.999Z`),
    });
    await donation.populate("donor", "username email");
    return res.status(201).json(donation);
  } catch (error) {
    return next(error);
  }
};

const updateDonation = async (req, res, next) => {
  try {
    const { pickupDate, ...fields } = req.body;
    const donation = await Donation.findOneAndUpdate(
      { _id: req.params.id, status: "available" },
      {
        $set: {
          ...fields,
          pickupDate: new Date(`${pickupDate}T00:00:00.000Z`),
          availableUntil: new Date(`${pickupDate}T23:59:59.999Z`),
        },
      },
      { new: true, runValidators: true }
    ).populate("donor", "username email");

    if (!donation) {
      return res.status(404).json({ message: "Only an available listing can be edited." });
    }
    return res.status(200).json(donation);
  } catch (error) {
    return next(error);
  }
};

module.exports = { listAll, createDonation, updateDonation, moderateDonation };
