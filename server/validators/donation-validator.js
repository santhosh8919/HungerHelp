const { z } = require("zod");

module.exports = z.object({
  organization: z.string().trim().min(2).max(120),
  foodType: z.string().trim().min(2).max(80),
  foodQuantity: z.coerce.number().positive().max(100000),
  address: z.string().trim().min(5).max(300),
  contactNumber: z.string().trim().min(7).max(24),
  pickupDate: z.string().date(),
  pickupWindow: z.enum(["morning", "afternoon", "evening", "flexible"]),
});
