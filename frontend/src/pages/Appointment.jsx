import React, { useContext, useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { assets } from "../assets/assets";
import { toast } from "react-toastify";
import axios from "axios";

const Appointment = () => {
  const { docId } = useParams();
  const { doctors, backendUrl, token, getDoctorsData } = useContext(AppContext);
  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const navigate = useNavigate();

  const [docInfo, setDocInfo] = useState(null);
  const [docSlot, setdocSlot] = useState([]);
  const [slotIndex, setslotIndex] = useState(0);
  const [slotTime, setslotTime] = useState("");

  const fetchDocInfo = () => {
    const docInfo = doctors.find((doc) => doc._id === docId);
    setDocInfo(docInfo);
  };
  useEffect(() => {
    fetchDocInfo();
  }, [docId, doctors]);

  const getAvailableSlots = async () => {
    setdocSlot([]);
    //GET CURRENT DATE
    let today = new Date();
    for (let i = 0; i < 7; i++) {
      //GETTING DATE WITH INDEX
      let currentDate = new Date();
      currentDate.setDate(today.getDate() + i);

      //Setting end time of the date with index

      let endTime = new Date();
      endTime.setDate(today.getDate() + i);
      endTime.setHours(21, 0, 0, 0);

      //Setting Hours

      if (today.getDate() == currentDate.getDate()) {
        currentDate.setHours(
          currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10
        );
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }
      let timeSlots = [];
      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        let day = currentDate.getDate();
        let month = currentDate.getMonth() + 1;
        let year = currentDate.getFullYear();

        //HIDE THE DATE AND TIME BOOKED ALEADY
        const slotDate = day + "_" + month + "_" + year;
        const slotTime = formattedTime;

        const isSlotAvaible = docInfo?.slots_booked?.[slotDate]?.includes(
          slotTime
        )
          ? false
          : true;

        if (isSlotAvaible) {
          //ADD TIME SLOT TO ARRAY
          timeSlots.push({
            datetime: new Date(currentDate),
            time: formattedTime,
          });
        }

        //INCREMENT TIME BY 30 MInutes
        currentDate.setMinutes(currentDate.getMinutes() + 30);
      }
      setdocSlot((prev) => [...prev, timeSlots]);
    }
  };

  const bookAppointment = async () => {
    if (!token) {
      toast.warn("Sign in To Book Appointment");
      return navigate("/login"), scrollTo(0, 0);
    }

    try {
      const date = docSlot[slotIndex][0].datetime;
      let day = date.getDate();
      let month = date.getMonth() + 1;
      let year = date.getFullYear();

      const slotDate = day + "_" + month + "_" + year;

      const { data } = await axios.post(
        backendUrl + "/api/user/book-appointment",
        { docId, slotDate, slotTime },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(data.message);
        getDoctorsData();
        navigate("/my-appointments");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    getAvailableSlots();
  }, [docInfo]);
  return (
    docInfo && (
      <div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <img
              className="bg-primary w-full sm:max-w-72 rounded-lg mt-4"
              src={docInfo.image}
              alt=""
            />
          </div>
          {/* DOC INFO, NAME, EXPERIENCE */}
          <div className="flex-1 border border-gray-500 rounded-lg p-8 py-7 bg-white mx-2 mt-4  sm:mx-0  ">
            <p className="flex items-center gap-2 text-2xl">
              {docInfo.name}
              <img className="w-5" src={assets.verified_icon} alt="" />
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
              <p className="text-md">
                {docInfo.degree}- {docInfo.speciality}
              </p>
              <button className="border-1 border-gray-300  text-black rounded-full px-4 py-1 ">
                {docInfo.experience}
              </button>
            </div>
            {/* DOC ABOUT */}
            <div>
              <p className="flex gap-2 items-center text-gray-700 mt-2 text-md">
                About <img className="w-4" src={assets.info_icon} alt="" />
              </p>
              <p className="text-sm text-gray-600 mt-2 text-justify">
                {docInfo.about}
              </p>
            </div>
            <div>
              <p className="flex items-center text-sm mt-2 font-semibold">
                Appointment Fee:<span className="ml-2"> {docInfo.fee}rs.</span>
              </p>
            </div>
          </div>
        </div>
        {/* BOOKING SLOTS */}
        <div className="sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700">
          <p>Booking Slots</p>
          <div className="flex gap-3 overflow-scroll mt-4 items-center w-full">
            {docSlot.length &&
              docSlot.map((item, index) => (
                <div
                  onClick={() => {
                    setslotIndex(index);
                  }}
                  className={`text-center py-6 min-w-16 cursor-pointer rounded-full border-1 border-gray-300 ${
                    slotIndex == index ? "bg-primary text-white" : ""
                  }`}
                  key={index}
                >
                  <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                  <p>{item[0] && item[0].datetime.getDate()}</p>
                </div>
              ))}
          </div>
          {/* TIME */}
          <div className="flex items-center gap-4 w-full overflow-x-scroll mt-4">
            {docSlot.length &&
              docSlot[slotIndex].map((item, index) => (
                <p
                  onClick={() => {
                    setslotTime(item.time);
                  }}
                  className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${
                    item.time == slotTime
                      ? "bg-primary text-white"
                      : "border-1 border-gray-300"
                  }`}
                  key={index}
                >
                  {item.time.toLowerCase()}
                </p>
              ))}
          </div>
          <button
            onClick={bookAppointment}
            className="bg-primary text-white py-3 px-10 border-gray-300 rounded-full mt-16 cursor-pointer hover:scale-105 transition-all duration-300"
          >
            Book an Appointment
          </button>
        </div>
      </div>
    )
  );
};

export default Appointment;
