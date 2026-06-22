import React, { useContext, useEffect } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { assets } from "../../assets/assets";

const DoctorAppointments = () => {
  const {
    dToken,
    appointments,
    getAppointments,
    completeAppointment,
    cancelAppointment,
  } = useContext(DoctorContext);

  useEffect(() => {
    getAppointments();
  }, [dToken]);

  return (
    <div className="w-full max-w-6xl m-5">
      <p className="mb-4 text-xl font-semibold text-gray-800">
        All Appointments
      </p>

      <div className="bg-white rounded-xl shadow-sm text-sm max-h-[80vh] min-h-[50vh] overflow-y-auto">
        {/* Header */}
        <div className="hidden sm:grid grid-cols-[0.5fr_2fr_2fr_3fr_1fr_1fr] gap-1 px-5 py-3 bg-gray-50 font-medium text-gray-700 sticky top-0">
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Date & Time</p>
          <p>Fee</p>
          <p>Action</p>
        </div>

        {/* Rows */}
        {appointments.length === 0 ? (
          <div className="text-center text-gray-500 py-10">No Data</div>
        ) : (
          appointments.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-[0.5fr_2fr_2fr_3fr_1fr_1fr] items-center gap-1 px-5 py-4 hover:bg-gray-50 transition-all"
            >
              {/* Index */}
              <p className="text-gray-600">{index + 1}</p>

              {/* Patient Info */}
              <div className="flex items-center gap-3">
                <p className="font-medium text-gray-800">
                  {item.userData?.name || "Unknown"}
                </p>
              </div>

              {/* Payment badge */}
              <div>
                <span className="px-3 py-1 text-xs font-semibold bg-green-100 text-green-700 rounded-full">
                  Cash
                </span>
              </div>

              {/* Date & Time */}
              <p className="text-gray-600">
                {item.slotDate},{" "}
                <span className="font-medium text-gray-800">
                  {item.slotTime}
                </span>
              </p>

              {/* Fee */}
              <p className="font-semibold text-gray-700">
                {item.docData?.fee} Rs
              </p>

              {/* Action buttons */}

              {item.cancelled ? (
                <p className="text-red-600 text-sm">Cancelled</p>
              ) : item.isCompleted ? (
                <p className="text-green-600 text-sm">Completed</p>
              ) : (
                <div className="flex items-center gap-4">
                  <img
                    onClick={() => cancelAppointment(item._id)}
                    src={assets.cancel_icon}
                    alt="Cancel"
                    className="w-8 h-8 cursor-pointer hover:opacity-80 transition-all"
                  />
                  <img
                    onClick={() => completeAppointment(item._id)}
                    src={assets.tick_icon}
                    alt="Approve"
                    className="w-8 h-8 cursor-pointer hover:opacity-80 transition-all"
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DoctorAppointments;
