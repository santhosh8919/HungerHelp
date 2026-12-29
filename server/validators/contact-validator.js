const { z } = require("zod");

module.exports = z.object({
  username: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(5).max(3000),
});
