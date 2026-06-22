import React from "react";

import { Routes, Route, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Doctor from "./pages/Doctors.jsx";
import MyAppointments from "./pages/MyAppointments";
import MyProfile from "./pages/MyProfile";
import Appointment from "./pages/Appointment";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer";
import ChatBot from "./pages/ChatBot.jsx";
import ResetPassword from "./pages/ResetPassword";

const App = () => {
  const location = useLocation();

  const currentPath = location.pathname;

  const hidelayout = currentPath === "/chatbot";
  return (
    <div className={hidelayout ? "h-0 p-0" : "mx-4 sm:mx-[10%]"}>
      <ToastContainer />
      {!hidelayout && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/doctors" element={<Doctor />} />
        <Route path="/doctors/:speciality" element={<Doctor />} />
        <Route path="/my-appointments" element={<MyAppointments />} />
        <Route path="/appointment/:docId" element={<Appointment />} />
        <Route path="/my-profile" element={<MyProfile />} />
        <Route path="/chatbot" element={<ChatBot />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Routes>

      {!hidelayout && <Footer />}
    </div>
  );
};

export default App;
