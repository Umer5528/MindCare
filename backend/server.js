import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import adminRouter from "./routes/adminRoute.js";
import doctorRouter from "./routes/doctorRoute.js";
import userRouter from "./routes/userRouter.js";
import chatRouter from "./routes/chatRoute.js";
import authUser from "./middlewares/authUser.js";

//APP CONFIGURATION
const app = express();
const PORT = process.env.PORT || 4000;
connectDB();
connectCloudinary();

//MDDLEWARES
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("MindAI backend Working");
});

//API ENDPOINTS

//API ENDPOINT FOR ADMIN
app.use("/api/admin", adminRouter);

//API ENDPOINT FOR DOCTOR
app.use("/api/doctor", doctorRouter);

//API ENDPOINT FOR USER REGISTERation
app.use("/api/user", userRouter);

//API FOR CHATBOT
app.use("/api/chat", chatRouter);

app.listen(PORT, () => {
  console.log("SERVER STARTED ON", PORT);
});
