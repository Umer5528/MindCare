import React from "react";
import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();
  return (
    <div className="md:mx-10 text-gray-700">
      <div className="grid sm:grid-cols-[3fr_1fr_1fr] gap-10 my-10 mt-40 text-sm">
        {/* Logo & About */}
        <div>
          <img src={assets.logo} alt="Logo" className="mb-5 w-32" />
          <p className="text-gray-500 text-justify">
            Lorem ipsum dolor, sit amet consectetur adipisicing elit. Reiciendis
            cupiditate iure doloribus, placeat at dolores modi deleniti minus
            recusandae alias aliquid laborum officiis beatae repellat, dicta
            mollitia perspiciatis, voluptate debitis perferendis. Hic dolores
            vel minima, sequi at maiores impedit voluptatum ex in, atque rem
            quia eaque reprehenderit nam. Nisi, repellendus!
          </p>
        </div>

        {/* Company Links */}
        <div className="ml-16">
          <p className="text-lg font-semibold mb-4">Company</p>
          <ul className="p-y-2 text-gray-500">
            <li
              className="hover:text-[#5f6fff] cursor-pointer"
              onClick={() => {
                navigate("/");
                scrollTo(0, 0);
              }}
            >
              Home
            </li>
            <li
              className="hover:text-[#5f6fff] cursor-pointer"
              onClick={() => {
                navigate("/about");
                scrollTo(0, 0);
              }}
            >
              About Us
            </li>
            <li
              className="hover:text-[#5f6fff] cursor-pointer"
              onClick={() => {
                scrollTo(0, 0);
                navigate("/contact");
              }}
            >
              Contact Us
            </li>
            <li className="hover:text-[#5f6fff] cursor-pointer">Privacy</li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <p className="text-lg font-semibold mb-4">Get in Touch</p>
          <p className="text-gray-500">+92 000 00000000</p>
          <p className="text-gray-500 hover:text-blue-600 cursor-pointer">
            <a href="mailto:umerbangash5528@gmail.com">
              umerbangash5528@gmail.com
            </a>
          </p>
        </div>
      </div>

      {/* Footer Bottom */}
      <hr className="border-gray-300" />
      <p className="text-center text-gray-500 py-5 text-sm">
        © 2025 - All Rights Reserved.
      </p>
    </div>
  );
};

export default Footer;
