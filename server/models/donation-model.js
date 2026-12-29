const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "USER",
      required: true,
    },
    organization: {
      type: String,
      required: true,
      trim: true,
    },
    foodType: {
      type: String,
      required: true,
      trim: true,
    },
    foodQuantity: {
      type: Number,
      required: true,
      min: 0.1,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    contactNumber: {
      type: String,
      required: true,
      trim: true,
    },
    pickupDate: {
      type: Date,
      required: true,
    },
    pickupWindow: {
      type: String,
      enum: ["morning", "afternoon", "evening", "flexible"],
      required: true,
    },
    availableUntil: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "claimed", "collected", "removed"],
      default: "available",
      required: true,
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "USER",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);
