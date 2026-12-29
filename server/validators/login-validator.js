const { z } = require("zod");

module.exports = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});
