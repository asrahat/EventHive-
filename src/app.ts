
import express, {type Application } from "express";
import globalErrorHandler from "./middleware/error.middleware";
import { authRoutes } from "./modules/auth/auth.route";
import { eventRoutes } from "./modules/event/event.route";
import { bookingRoutes } from "./modules/booking/booking.route";

const app: Application = express();


app.use(express.json());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API",
  });
});


app.use(globalErrorHandler);

export default app;
