import validator from "validator";
import bcrypt from "bcrypt";
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import crypto from "crypto";
import nodemailer from "nodemailer";

//API TO REGISTER USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.json({ success: false, message: "Missing Details" });
    }
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Enter a valid email" });
    }
    if (password.length < 8) {
      return res.json({ success: false, message: "Enter a strong password" });
    }

    // Check if user exists
    let existingUser = await userModel.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return res.json({ success: false, message: "Email already exists" });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    if (existingUser && !existingUser.isVerified) {
      // If user exists but isn't verified, update their info and new OTP
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.otp = otp;
      existingUser.otpExpire = otpExpire;
      await existingUser.save();
    } else {
      // Create new user
      const newUser = new userModel({
        name,
        email,
        password: hashedPassword,
        otp,
        otpExpire,
        isVerified: false,
      });
      await newUser.save();
    }

    // Send Email
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const message = `Welcome to MindaAI! Your account verification OTP is: ${otp}. It is valid for 10 minutes.`;
    // EMAIL STRUCTURE
    const html = `
<div style="font-family:Arial;background:#f4f4f4;padding:30px;">
  <div style="max-width:500px;margin:auto;background:white;padding:30px;border-radius:12px;text-align:center;">

    <h2 style="color:#111;">MindaAI Verification</h2>

    <p style="color:#555;font-size:15px;">
      Use this OTP to verify your account. It is valid for 10 minutes.
    </p>

    <div style="font-size:28px;font-weight:bold;letter-spacing:6px;margin:20px 0;color:#4f46e5;">
      ${otp}
    </div>

    <p style="font-size:12px;color:gray;">
      If you didn’t request this, ignore this email.
    </p>

  </div>
</div>
`;
    await transporter.sendMail({
      to: email,
      subject: "Verify your MindAI Account",
      html,
    });

    res.json({ success: true, message: "OTP sent to your email" });
  } catch (error) {
    console.error("Registration error:", error);
    res.json({ success: false, message: "Something went wrong on the server" });
  }
};

//  API TO VERIFY OTP
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    if (user.isVerified) {
      return res.json({ success: false, message: "Account already verified" });
    }

    if (user.otp !== otp || user.otpExpire < Date.now()) {
      return res.json({ success: false, message: "Invalid or expired OTP" });
    }

    // Mark as verified and clear OTP fields
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    // Log the user in
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({
      success: true,
      message: "Account Verified Successfully",
      token,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API FOR USER LOGN

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User Doest not exist" });
    }
    if (!user.isVerified) {
      return res.json({
        success: false,
        message: "Please verify your email first",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Incorrect Credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API TO GET USERS PROFILE DATA
const getProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const userData = await userModel.findById(userId).select("-password");

    res.json({ success: true, userData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API TO UPDATE THE USER PROFILE
const updateProfile = async (req, res) => {
  try {
    const { userId, name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;
    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: "Data Missing" });
    }

    await userModel.findByIdAndUpdate(userId, {
      name,
      phone,
      address: JSON.parse(address),
      dob,
      gender,
    });
    if (imageFile) {
      // UPLOAD USER IMAGE TO CLOUDINARY
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });

      //SAVING THE URL IN THE LOCAL VARIABLE SO THAT WE CAN STORE THAT URL IN MONGODB
      const imageUrl = imageUpload.secure_url;

      await userModel.findByIdAndUpdate(userId, { img: imageUrl });
    }
    res.json({ success: true, message: "Profile Updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};
//LOGIC TO BOOK THE APPINTMENT WITH DOCTOR
const bookAppointment = async (req, res) => {
  try {
    // extract token from headers
    const token = req.headers.token;
    if (!token) {
      return res.json({ success: false, message: "No token provided" });
    }

    // decode user ID from token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id; // matches jwt.sign({ id: user._id })

    const { docId, slotDate, slotTime } = req.body;

    const docData = await doctorModel.findById(docId).select("-password");

    if (!docData.available) {
      return res.json({ success: false, message: "Doctor Not Available" });
    }

    let slots_booked = docData.slots_booked;

    // Check slot availability
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) {
        return res.json({ success: false, message: "Slot Not Available" });
      } else {
        slots_booked[slotDate].push(slotTime);
      }
    } else {
      slots_booked[slotDate] = [slotTime];
    }

    //  Fetch user data
    const userData = await userModel.findById(userId).select("-password");

    delete docData.slots_booked;

    const appointmentData = {
      userId,
      docId,
      userData,
      docData,
      amount: docData.fee,
      slotTime,
      slotDate,
      date: Date.now(),
    };

    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({ success: true, message: "Appointment Booked" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//GET LIST OF APPOINTMENTS FOR FRONTEND myappointment page
const listAppointment = async (req, res) => {
  try {
    const userId = req.userId;
    const appointments = await appointmentModel.find({ userId });

    res.json({ success: true, appointments });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};
//Logic To Cancel the Appointment
const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const userId = req.userId;

    const appointmentData = await appointmentModel.findById(appointmentId);

    //VERIFY APPOINTMENT USER
    if (appointmentData.userId != userId) {
      return res.json({ success: false, message: "unauthorized Action" });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    //RELEASING DOCTOR SLOT

    const { docId, slotDate, slotTime } = appointmentData;

    const doctorData = await doctorModel.findById(docId);

    let slots_booked = doctorData.slots_booked;

    slots_booked[slotDate] = slots_booked[slotDate].filter(
      (e) => e !== slotTime,
    );

    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Send Reset Email Controller
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    // Generate Reset Token using crypto
    const resetToken = crypto.randomBytes(20).toString("hex");

    // Hash token and save to DB (security practice)
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires in 10 minutes
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    // Create Reset URL (Point this to your Frontend Route)
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    // Send Email
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const message = `You have requested a password reset. Please click the link below to reset your password:\n\n${resetUrl}`;

    await transporter.sendMail({
      to: user.email,
      subject: "Password Reset Request",
      text: message,
    });

    res.json({ success: true, message: "Email sent" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Reset Password Controller (To be called when user clicks the link)
const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  // Hash the token from URL to compare with DB
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  try {
    const user = await userModel.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }, // Check if time is valid
    });

    if (!user) {
      return res.json({ success: false, message: "Invalid or Expired Token" });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Clear reset fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ success: true, message: "Password Updated Successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
export {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  forgotPassword,
  resetPassword,
  verifyOTP,
};
