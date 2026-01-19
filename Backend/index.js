import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { dbConnection } from "./config/dbConnect.js";
import router from "./routes/authRoutes.js";
import teamRouter from "./routes/teamRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

dbConnection();

app.use("/api/auth", router);
app.use("/api/teams/", teamRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
