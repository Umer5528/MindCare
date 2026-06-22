import React, { useContext } from "react";

import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";

const TopDoctors = () => {
  const navigate = useNavigate();
  const { doctors } = useContext(AppContext);
  return (
    <div className="flex flex-col items-center gap-4 my-8 text-gray-900 md:mx-10">
      <h1 className="font-bold text-3xl">
        Top <span className="primary">Doctors</span> to Book
      </h1>
      <p className="sm:w-1/3 text-sm">
        Simply browse through our extensive list of trusted doctors.
      </p>
      <div
        className="w-full grid grid-cols-auto gap-4 pt-4 gap-y-6 px-3 sm:px-3 "
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}
      >
        {doctors.slice(0, 10).map((item, idx) => (
          <div
            onClick={() => navigate(`/appointment/${item._id}`)}
            key={idx}
            className="border-2 cursor-pointer border-blue-200 rounded-2xl hover:translate-y-[-10px] transition-all duration-500 overflow-hidden"
          >
            <img src={item.image} alt="" className="bg-blue-50" />
            <div className="p-4">
              <div
                className={`flex flex-row ${
                  item.available ? "text-green-400 " : "text-gray-500"
                } gap-2 text-sm items-center`}
              >
                <p
                  className={`w-2 h-2 rounded-full ${
                    item.available ? "bg-green-500" : "bg-gray-500"
                  }`}
                ></p>
                <p>{item.available ? "Available" : "Not Available"}</p>
              </div>
              <p className="text-lg font-medium">{item.name}</p>
              <p className="text-sm">{item.speciality}</p>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => {
          navigate("/doctors");
          scrollTo(0, 0);
        }}
        className="px-8 py-2 cursor-pointer text-sm mt-10 rounded-full bg-gray-200 border-2 border-blue-400 hover:text-white hover:bg-blue-400  transition-all duration-200"
      >
        See More
      </button>
    </div>
  );
};

export default TopDoctors;
