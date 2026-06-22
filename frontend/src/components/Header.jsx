import React from "react";
import { assets } from "../assets/assets";

const Header = () => {
  return (
    <div className="flex flex-col md:flex-row flex-wrap bg-primary rounded-lg px-6 md:px-10 lg:px-15 mt-4">
      {/* LEFT SIDE */}
      <div className="md:w-1/2 flex flex-col items-start justify-center gap-4 py-10 m-auto md:py-[10vw] md:mb-[-30px]">
        <p className="text-2xl font-bold leading-tight text-white md:text-3xl lg:text-4xl">
          MindCare Psychological Clinic, <br /> Mental Health Matters
        </p>
        <div className="flex flex-col text-white text-sm items-center gap-4 md:flex-row font-light">
          <img className="w-28" src={assets.group_profiles} alt="" />
          <p>
            Simply browse through our extensive list of trusted Psychiatrists,
            <br className="hidden sm:block" /> schedule your appointment
            hassle-free
          </p>
        </div>
        <a
          href="#speciality"
          className="text-black flex flex-cold bg-white rounded-full shadow-md shadow-gray-500 px-8 py-3 gap-4 hover:bg-blue-200 hover:scale-105 transition-all duration-400"
        >
          Book Appointment
          <img src={assets.arrow_icon} alt="" className="w-3" />
        </a>
        <button
          onClick={() => window.open("/chatbot")}
          className="text-black flex flex-cold bg-white rounded-full shadow-md shadow-gray-500 px-8 py-3 gap-4 hover:bg-blue-200 hover:scale-105 transition-all duration-400 cursor-pointer"
        >
          Chat With MindAI
          <img src={assets.arrow_icon} alt="" className="w-3" />
        </button>
      </div>
      {/* RGGHT SIDE */}
      <div className="md:w-1/2 relative">
        <img
          className="w-full md:absolute rounded-lg bottom-0 h-auto"
          src={assets.header_img}
          alt=""
        />
      </div>
    </div>
  );
};

export default Header;
