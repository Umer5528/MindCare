import React, { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import { useState } from "react";
import { toast } from "react-toastify";
import { useEffect } from "react";
import axios from "axios";

const myAppointments = () => {
  const { backendUrl, token, getDoctorsData } = useContext(AppContext);

  const [appointments, setAppointments] = useState([]);

  const getUserAppointments = async () => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/appointments",
        {},
        {
          headers: { token },
        },
      );

      if (data.success) {
        //BECAUSE WE WILL GET APPOINTMENTS IN REVERSE ORDER SO USED REVERSE METHOD
        setAppointments(data.appointments.reverse());
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/cancel-appointment",
        { appointmentId },
        { headers: { token } },
      );
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
        getDoctorsData();
      } else toast.error(data.message);
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      getUserAppointments();
    }
  }, [token]);

  return (
    <div>
      <p className="mt-8 font-semibold text-lg">My Appointments</p>
      <hr className="text-gray-400  " />
      <div>
        {appointments.map((item, index) => (
          <div
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b"
            key={index}
          >
            <div>
              <img
                className="w-32 bg-indigo-50"
                src={item.docData.image}
                alt=""
              />
            </div>
            <div className="flex-1 text-sm text-gray-600">
              <p className="text-neutral-600 font-semibold">
                {item.docData.name}
              </p>
              <p>{item.docData.speciality}</p>
              <p className="text-neutral-600 font-semibold mt-4">Address: </p>
              <p className="text-xs">{item.docData.address.line1}</p>
              <p className="text-xs">{item.docData.address.line2}</p>
              <p className="text-xs mt-4">
                <span className="text-xs font-medium text-gray-700 mt-4">
                  Date & Time:{" "}
                </span>{" "}
                {item.slotDate} | {item.slotTime}
              </p>
            </div>
            <div></div>

            <div className="flex flex-col justify-end gap-1">
              {!item.cancelled && !item.isCompleted ? (
                <div>
                  <button
                    onClick={() => cancelAppointment(item._id)}
                    className="border-gray-400 py-2 px-6 cursor-pointer bg-white text-medium text-gray-600 border hover:bg-red-600 hover:text-white transition-all duration-300"
                  >
                    Cancel Appointment
                  </button>
                </div>
              ) : item.isCompleted ? (
                <p className="text-green-600 font-medium text-sm mt-2">
                  Appointment Completed
                </p>
              ) : (
                <p className="text-red-500 font-medium text-sm mt-2">
                  Appointment Cancelled
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default myAppointments;
