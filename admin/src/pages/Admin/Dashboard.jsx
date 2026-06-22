import React, { useContext, useEffect } from "react";
import { AdminContext } from "../../context/AdminContext.jsx";
import { assets } from "../../assets/assets.js";

const Dashboard = () => {
  const { aToken, getDashData, cancelAppointment, dashData } =
    useContext(AdminContext);

  useEffect(() => {
    if (aToken) {
      getDashData();
    }
  }, [aToken]);

  if (!dashData) {
    return (
      <p className="text-center text-gray-500 py-10">Loading dashboard...</p>
    );
  }

  return (
    <div className="m-5">
      {/* Top Stats Section */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all duration-200">
          <img src={assets.doctor_icon} alt="" className="w-14" />
          <div>
            <p className="text-xl font-semibold text-gray-600">
              {dashData.doctors}
            </p>
            <p className="text-sm text-gray-400">Doctors</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all duration-200">
          <img src={assets.appointments_icon} alt="" className="w-14" />
          <div>
            <p className="text-xl font-semibold text-gray-600">
              {dashData.appointments}
            </p>
            <p className="text-sm text-gray-400">Appointments</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all duration-200">
          <img src={assets.patients_icon} alt="" className="w-14" />
          <div>
            <p className="text-xl font-semibold text-gray-600">
              {dashData.patients}
            </p>
            <p className="text-sm text-gray-400">Patients</p>
          </div>
        </div>
      </div>

      {/* Latest Bookings */}
      <div className="bg-white mt-10 rounded border border-gray-300 overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-4 bg-gray-50 border-b border-gray-200">
          <img src={assets.list_icon} alt="" />
          <p className="font-semibold text-gray-700">Latest Bookings</p>
        </div>

        {dashData.latestAppointments?.length > 0 ? (
          dashData.latestAppointments.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between px-6 py-3 border-t border-gray-100 hover:bg-gray-50 transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <img
                  src={item.docData.image}
                  alt=""
                  className="rounded-full w-10 h-10 object-cover"
                />
                <div className="text-sm">
                  <p className="text-gray-800 font-medium">
                    {item.docData.name}
                  </p>
                  <p className="text-gray-500">{item.slotDate}</p>
                </div>
              </div>
              {item.cancelled ? (
                <p className="text-red-400 text-xs font-medium">Cancelled</p>
              ) : item.isCompleted ? (
                <p className="text-green-400 text-xs font-medium">Completed</p>
              ) : (
                <img
                  onClick={() => cancelAppointment(item._id)}
                  className="w-10 cursor-pointer"
                  src={assets.cancel_icon}
                  alt=""
                />
              )}
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400 py-4">No recent bookings</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
