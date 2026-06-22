import React, { useContext, useState } from "react";

import { AdminContext } from "../context/AdminContext";

import axios from "axios";
import { toast } from "react-toastify";
import { DoctorContext } from "../context/DoctorContext";
const Login = () => {
  const [state, setState] = useState("Admin");
  const [isDisabled, setisDisabled] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { setAToken, backendUrl } = useContext(AdminContext);
  const { setdToken } = useContext(DoctorContext);
  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      if (state === "Admin") {
        const { data } = await axios.post(`${backendUrl}/api/admin/login`, {
          email,
          password,
        });
        setisDisabled(true);

        if (data.sucess) {
          localStorage.setItem("aToken", data.token);
          setAToken(data.token);
          setisDisabled(false);
        } else {
          toast.error(data.message);
          setisDisabled(false);
        }
      } else {
        const { data } = await axios.post(backendUrl + "/api/doctor/login", {
          email,
          password,
        });
        if (data.sucess) {
          localStorage.setItem("dToken", data.token);
          setdToken(data.token);
          console.log(data.token);
          setisDisabled(false);
        } else {
          toast.error(data.message);
          setisDisabled(false);
        }
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <form
      onSubmit={submitHandler}
      action=""
      className="min-h-[80vh] flex items-center"
    >
      <div className="flex flex-col gap-3- m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg">
        <p className="text-2xl font-semibold m-auto">
          <span className="text-blue-800">{state} </span>Login
        </p>
        <div className="w-full mb-6">
          <p>Email</p>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            type="email"
            required
            placeholder="abc@gmail.com"
            className="border border-gray-400 w-full p-2 rounded mt-2"
          />
        </div>
        <div className="w-full">
          <p>Password</p>
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            type="password"
            required
            className="border border-gray-400 w-full p-2 rounded mt-2"
          />
        </div>
        <button
          className={`bg-blue-800 text-white w-[75%] mx-auto py-2 rounded-md text-sm mt-6 mb-4 cursor-pointer hover:scale-110 transition-all duration-200 ${
            isDisabled ? "bg-gray-400 text-black" : ""
          }`}
          disabled={isDisabled}
        >
          {isDisabled ? "Signing In..." : "Sign In"}
        </button>
        {state === "Admin" ? (
          <p>
            Doctor Login{" "}
            <span
              className="text-blue-800 underline cursor-pointer"
              onClick={() => setState("Doctor")}
            >
              Click Here
            </span>
          </p>
        ) : (
          <p>
            Admin Login{" "}
            <span
              className="text-blue-800 underline cursor-pointer"
              onClick={() => setState("Admin")}
            >
              Click Here
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;
