require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const router = require("./router/auth-router");
const connectDb = require("./utils/db");
const bootstrapAdmin = require("./utils/bootstrap-admin");
const contactRoute = require("./router/contact-router");
const donationRoute = require("./router/donation-router");
const notificationRoute = require("./router/notification-router");
const adminRoute = require("./router/admin-router");
const errorMiddleware = require("./middlewares/error-middleware");

const corsOptions = {
  origin: (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, ""),
  methods: "GET,POST,PUT,DELETE,PATCH,HEAD",
  credentials: true,
};
app.use(cors(corsOptions));
// to get the json data in express app.
app.use(express.json());
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
// Log all incoming requests (for debugging purposes)
app.use((req, res, next) => {
    console.log(`Incoming request: ${req.method} ${req.url}`);
    next();
  });

// Mount the Router: To use the router in your main Express app, you can "mount" it at a specific URL prefix
app.use("/api/auth", router);
app.use("/api/form", contactRoute);
app.use("/api/donations", donationRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/admin", adminRoute);

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
connectDb()
  .then(bootstrapAdmin)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`server is running at port: ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("server startup failed:", error.message);
    process.exit(1);
  });
