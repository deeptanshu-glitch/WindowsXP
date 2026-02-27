import React from "react";
import Logo from "../assets/Logo.jpeg";
import { RiAdminFill } from "react-icons/ri";
import { FaUser } from "react-icons/fa";

function Login() {
  return (
    <div className="h-screen w-full flex flex-col bg-[#3c8ad6]">
      {/* Top blue strip */}
      <div className="h-[120px] w-full bg-[#0d5fb7]" />

      {/* Main content */}
      <div className="flex-1 w-full bg-gradient-to-b from-[#4aa0ea] to-[#2b79c8] flex items-center justify-center px-6">
        <div className="flex items-center gap-12 md:gap-20">
          {/* Windows logo + text */}
          <div className="flex flex-col items-center text-white">
            <img
              src={Logo}
              alt="Windows Logo"
              className="w-[120px] md:w-[140px] object-contain"
            />
            <p className="mt-3 text-sm md:text-base">
              To begin, click your user name
            </p>
          </div>

          {/* User accounts */}
          <div className="flex flex-col gap-4">
            <button className="flex items-center gap-3 bg-white/20 hover:bg-white/30 text-white px-4 py-3 rounded-md min-w-[220px] transition">
              <RiAdminFill className="text-2xl" />
              <span className="text-base font-medium">Administrator</span>
            </button>

            <button className="flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-md min-w-[220px] transition">
              <FaUser className="text-xl" />
              <span className="text-base font-medium">Guest</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom blue strip */}
      <div className="h-[120px] w-full bg-[#0d5fb7]" />
    </div>
  );
}

export default Login;