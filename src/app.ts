import express from "express"
import cors from "cors"
import authRouter from "./modules/auth/auth.route"
import { errorMiddleware } from "./middleware/error.middleware";
import eventRouter from "./modules/event/event.route"
import bookingRouter from "./modules/booking/booking.route"

const app = express()


// middleware
app.use(cors());
app.use(express.json());


// Api routes

app.use("/api/v1/auth", authRouter);

app.use("/api/v1/events", eventRouter)

app.use("/api/v1/bookings", bookingRouter);


app.get("/", (req, res) => {
  res.send("EventHive API is running!");
});



// global error handler
app.use(errorMiddleware);
export default app;