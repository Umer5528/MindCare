import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
const Doctors = () => {
  const { speciality } = useParams();
  const { doctors } = useContext(AppContext);
  const [filterDoc, setfilterDoc] = useState([]);
  const navigate = useNavigate();
  const applyFilter = () => {
    if (speciality) {
      setfilterDoc(doctors.filter((doc) => doc.speciality === speciality));
    } else {
      setfilterDoc(doctors);
    }
  };
  useEffect(() => {
    applyFilter();
  }, [doctors, speciality]);
  return (
    <div>
      <p className="text-gray-600 mt-6">
        Browse through the doctors specialist.
      </p>
      <div className="flex flex-col sm:flex-row items-start gap-5 mt-16">
        <div className="flex flex-col text-sm text-gray-600 gap-4">
          <p
            onClick={() => {
              speciality === "Forensic"
                ? navigate("/doctors")
                : navigate("/doctors/Forensic");
            }}
            className={`w-[940vw] sm:w-auto pl-3 py-1.5 border border-gray-400 rounded transition-all duration-300 cursor-pointer px-12 ${
              speciality === "Forensic" ? "bg-primary text-white scale-105" : ""
            }`}
          >
            Forensic
          </p>
          <p
            onClick={() => {
              speciality === "Addiction"
                ? navigate("/doctors")
                : navigate("/doctors/Addiction");
            }}
            className={`w-[940vw] sm:w-auto pl-3 py-1.5 border border-gray-400 rounded transition-all duration-300 cursor-pointer px-12 ${
              speciality === "Addiction"
                ? "bg-primary text-white scale-105:"
                : ""
            }`}
          >
            Addiction
          </p>
          <p
            onClick={() => {
              speciality === "Clinical"
                ? navigate("/doctors")
                : navigate("/doctors/Clinical");
            }}
            className={`w-[940vw] sm:w-auto pl-3 py-1.5 border border-gray-400 rounded transition-all duration-300 cursor-pointer px-12 ${
              speciality === "Clinical"
                ? "bg-primary text-white scale-105:"
                : ""
            }`}
          >
            Clinical
          </p>
          <p
            onClick={() => {
              speciality === "Child"
                ? navigate("/doctors")
                : navigate("/doctors/Child");
            }}
            className={`w-[940vw] sm:w-auto pl-3 py-1.5 border border-gray-400 rounded transition-all duration-300 cursor-pointer px-12 ${
              speciality === "Child" ? "bg-primary text-white scale-105:" : ""
            }`}
          >
            Child
          </p>
          <p
            onClick={() => {
              speciality === "OCD"
                ? navigate("/doctors")
                : navigate("/doctors/OCD");
            }}
            className={`w-[940vw] sm:w-auto pl-3 py-1.5 border border-gray-400 rounded transition-all duration-300 cursor-pointer px-12 ${
              speciality === "OCD" ? "bg-primary text-white scale-105:" : ""
            }`}
          >
            OCD
          </p>
        </div>
        <div
          className="w-full grid grid-cols-auto gap-4 gap-y-6"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          }}
        >
          {filterDoc.map((item, idx) => (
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
      </div>
    </div>
  );
};

export default Doctors;
