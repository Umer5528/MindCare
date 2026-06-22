import React, { useContext, useState } from "react";

import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../../context/AppContext";

const ResetPassword = () => {
  const { backendUrl } = useContext(AppContext);
  const navigate = useNavigate();
  const { token } = useParams(); // Get the token from the URL

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    try {
      setIsSubmitting(true);

      // API Call to reset the password
      const { data } = await axios.post(
        backendUrl + "/api/user/reset-password/" + token,
        { password: newPassword }
      );

      if (data.success) {
        toast.success("Password has been reset successfully!");
        navigate("/login"); // Redirect user to login page
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <form
        onSubmit={onSubmitHandler}
        className="flex flex-col gap-3 p-8 min-w-[360px] sm:min-w-[96px] border border-gray-200 rounded-xl text-gray-600 text-sm shadow-lg"
      >
        <p className="text-2xl font-semibold">Reset Password</p>
        <p className="text-sm text-gray-500">Enter your new password below.</p>

        <div className="w-full mt-4">
          <label>New Password</label>
          <input
            className="border border-gray-300 rounded-lg w-full p-2 mt-1"
            type="password"
            onChange={(e) => setNewPassword(e.target.value)}
            value={newPassword}
            required
            minLength={6}
          />
        </div>

        <div className="w-full">
          <label>Confirm New Password</label>
          <input
            className="border border-gray-300 rounded-lg w-full p-2 mt-1"
            type="password"
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            value={confirmNewPassword}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`bg-primary text-white px-8 py-2 rounded-md w-full mt-4 ${
            isSubmitting
              ? "bg-gray-400 cursor-not-allowed"
              : "hover:bg-primary-dark"
          }`}
        >
          {isSubmitting ? "Resetting..." : "Submit New Password"}
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;
