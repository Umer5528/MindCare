import React, { useContext, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { assets } from "../assets/assets.js";
import axios from "axios";
import { toast } from "react-toastify";

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, loadUserProfileData } =
    useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [img, setImg] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const updateUserProfileData = async () => {
    if (isLoading) return;
    try {
      const formData = new FormData();
      formData.append("userId", userData._id);
      formData.append("name", userData.name);
      formData.append("email", userData.email);
      formData.append("phone", userData.phone);
      formData.append("address", JSON.stringify(userData.address));
      formData.append("gender", userData.gender);
      formData.append("dob", userData.dob);

      img && formData.append("img", img);

      const { data } = await axios.post(
        backendUrl + "/api/user/update-profile",
        formData,
        { headers: { token } }
      );
      if (data.success) {
        toast.success("Profile Updated Successfully");
        await loadUserProfileData();
        setIsEdit(false);
        setImg(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  if (!userData) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="ml-4 text-gray-600 text-lg">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg flex flex-col gap-2 text-sm mt-10">
      {isEdit ? (
        <label htmlFor="img">
          <div className="inline-block relative cursor-pointer">
            <img
              src={img ? URL.createObjectURL(img) : userData.img}
              alt=""
              className="w-66 rounded opacity-75"
            />
            {!img && (
              <img
                src={assets.upload_icon}
                alt="Upload icon"
                className="w-16 absolute bottom-12 right-12"
              />
            )}
          </div>
          <input
            onChange={(e) => setImg(e.target.files[0])}
            type="file"
            accept="image/*"
            id="img"
            hidden
          />
        </label>
      ) : (
        <img className="w-36 rounded-md" src={userData?.img} alt="" />
      )}

      {isEdit ? (
        <input
          type="text"
          className="border bg-gray-50 border-gray-600 text-3xl font-medium max-w-60 mt-4"
          placeholder="Enter Your Name"
          onChange={(e) =>
            setUserData((prev) => ({ ...prev, name: e.target.value }))
          }
          value={userData?.name || ""}
        />
      ) : (
        <p className="font-medium text-3xl mt-4 text-neutral-800">
          {userData?.name || ""}
        </p>
      )}

      <hr className="bg-zinc-300 h-[1px] border-none" />
      <div>
        <p className="text-neutral-500 underline mt-3">CONTACT INFORMATION</p>
      </div>

      <div className="grid grid-cols-[1fr_3fr] gap-y-2.5 mt-3 text-zinc-700">
        <p className="font-medium">EMAIL ID:</p>
        <p className="text-blue-500">{userData?.email || "N/A"}</p>

        <p className="font-medium">Phone No.</p>
        {isEdit ? (
          <input
            type="text"
            className="bg-gray-100 max-w-52"
            placeholder="Enter Your Phone"
            onChange={(e) =>
              setUserData((prev) => ({ ...prev, phone: e.target.value }))
            }
            value={userData?.phone || ""}
          />
        ) : (
          <p className="text-blue-500">{userData?.phone || "N/A"}</p>
        )}

        <p className="font-medium">Address:</p>
        {isEdit ? (
          <div>
            <input
              className="bg-gray-100 max-w-52"
              type="text"
              value={userData?.address?.line1 || ""}
              onChange={(e) =>
                setUserData((prev) => ({
                  ...prev,
                  address: { ...prev.address, line1: e.target.value },
                }))
              }
            />
            <br />
            <input
              className="bg-gray-100 max-w-52"
              type="text"
              value={userData?.address?.line2 || ""}
              onChange={(e) =>
                setUserData((prev) => ({
                  ...prev,
                  address: { ...prev.address, line2: e.target.value },
                }))
              }
            />
          </div>
        ) : (
          <p>
            {userData?.address?.line1} <br /> {userData?.address?.line2}
          </p>
        )}
      </div>

      <div>
        <p className="text-neutral-500 underline mt-3">BASIC INFORMATION</p>
        <div className="grid grid-cols-[1fr_3fr] mt-3 gap-y-2.5 text-neutral-500">
          <p className="font-medium">Gender:</p>
          {isEdit ? (
            <select
              className="max-w-20 bg-gray-100"
              value={userData?.gender || "Male"}
              onChange={(e) =>
                setUserData((prev) => ({ ...prev, gender: e.target.value }))
              }
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          ) : (
            <p className="text-gray-400">{userData?.gender || "N/A"}</p>
          )}

          <p className="font-medium">Date of Birth:</p>
          {isEdit ? (
            <input
              className="max-w-28 bg-gray-100"
              type="Date"
              value={userData?.dob ? userData.dob.split("T")[0] : ""}
              onChange={(e) =>
                setUserData((prev) => ({ ...prev, dob: e.target.value }))
              }
            />
          ) : (
            <p className="text-gray-400">{userData?.dob || "N/A"}</p>
          )}
        </div>
      </div>

      <div className="mt-10">
        {isEdit ? (
          <button
            className="border border-gray-400 rounded-2xl px-6 py-2 cursor-pointer hover:scale-105 hover:bg-blue-600 hover:text-white transition-all duration-300"
            onClick={updateUserProfileData}
          >
            Save Info
          </button>
        ) : (
          <button
            className="border border-gray-400 rounded-2xl px-6 py-2 cursor-pointer hover:scale-105 hover:bg-blue-600 hover:text-white transition-all duration-300"
            onClick={() => setIsEdit(true)}
          >
            Edit
          </button>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
