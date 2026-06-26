import express from "express";
import quoteRoutes from "./routes/quoteRoutes";
import logger from "./middleware/logger";

const app = express();

app.use(express.json());
app.use(logger);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend Internship Assignment API Running"
  });
});

app.use("/quotes", quoteRoutes);

export default app;