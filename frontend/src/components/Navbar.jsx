import React, { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { AppContext } from "../../context/AppContext";
import { toast } from "react-toastify";

const Navbar = () => {
  const navigate = useNavigate();

  const { token, setToken, userData } = useContext(AppContext);

  const logout = () => {
    setToken(false);
    localStorage.removeItem("token");
    navigate("/login");
    toast.error("Signed Out");
  };

  return (
    <div className="flex items-center justify-between bg-white py-4 border-b border-b-gray-500 sticky top-0 z-50 ">
      <img
        src={assets.logo}
        alt="Logo"
        className="h-12 cursor-pointer"
        onClick={() => {
          navigate("/");
          scrollTo(0, 0);
        }}
      />

      <ul className="gap-5 text-gray-700 font-medium hidden md:flex items-start ">
        <li>
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "text-blue-500 border-b-2 border-blue-500 pb-1" : ""
            }
          >
            Home
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/doctors"
            className={({ isActive }) =>
              isActive ? "text-blue-500 border-b-2 border-blue-500 pb-1" : ""
            }
          >
            All Doctors
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              isActive ? "text-blue-500 border-b-2 border-blue-500 pb-1" : ""
            }
          >
            About
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              isActive ? "text-blue-500 border-b-2 border-blue-500 pb-1" : ""
            }
          >
            Contact
          </NavLink>
        </li>
      </ul>
      {token && userData ? (
        <div className="flex items-center gap-2 group relative">
          <img src={userData.img} alt="" className="w-8 rounded-full" />
          <img src={assets.dropdown_icon} alt="" className="w-2.5" />
          <div className="absolute top-0 right-0 pt-14 text-base font-small text-gray-500 cursor-pointer z-20 hidden group-hover:block">
            <div className="min-w-48 flex flex-col bg-gray-100 text-gray-600 gap-4 rounded-md p-8">
              <p
                onClick={() => navigate("/my-profile")}
                className="hover:text-gray-800 cursor-pointer"
              >
                My Profile
              </p>
              <p
                onClick={() => navigate("/my-appointments")}
                className="hover:text-gray-800 cursor-pointer"
              >
                My Appointments
              </p>
              <p onClick={logout} className="hover:text-red-500 cursor-pointer">
                Logout
              </p>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => {
            navigate("/login");
            scrollTo(0, 0);
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition cursor-pointer hidden md:block"
        >
          Sign in
        </button>
      )}
    </div>
  );
};

export default Navbar;
