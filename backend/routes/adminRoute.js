import express from "express";
import {
  addDoctor,
  loginAdmin,
  allDoctors,
  appointmentsAdmin,
  appointmentCancel,
  adminDashboard,
  deleteDoctor,
} from "../controllers/adminController.js";
import upload from "../middlewares/multer.js";
import authAdmin from "../middlewares/authAdmin.js";
import { changeAvailability } from "../controllers/doctorController.js";

const adminRouter = express.Router();

//ADD DOCTOR BY ADMIN
adminRouter.post("/add-doctor", authAdmin, upload.single("image"), addDoctor);

//LOGIN ADMIN ROUTE
adminRouter.post("/login", loginAdmin);

//ALL DOCTOS (MAKE IT GET THEN)
adminRouter.post("/all-doctors", authAdmin, allDoctors);

//CHANGE AVAILIBILITY
adminRouter.post("/change-availability", authAdmin, changeAvailability);

//FOR ALL APPOINTMENTS
adminRouter.get("/appointments", authAdmin, appointmentsAdmin);

//CANCEL APPOINTMENT
adminRouter.post("/cancel-appointment", authAdmin, appointmentCancel);

//ADMIN DASHBOARD
adminRouter.get("/dashboard", authAdmin, adminDashboard);

//REMOVE DOCTOR
adminRouter.post("/delete-doctor", authAdmin, deleteDoctor);
export default adminRouter;
