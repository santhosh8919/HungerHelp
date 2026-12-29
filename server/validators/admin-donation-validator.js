const { z } = require("zod");
const donationSchema = require("./donation-validator");

module.exports = donationSchema.extend({
  donorEmail: z.string().trim().email(),
});
