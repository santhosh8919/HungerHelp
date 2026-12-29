const { ZodError } = require("zod");

const errorMiddleware = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    return res.status(422).json({
      message: "Please check the information you entered.",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "The requested record ID is invalid." });
  }

  console.error("Request failed:", error);
  return res.status(500).json({ message: "Something went wrong. Please try again." });
};

module.exports = errorMiddleware;
