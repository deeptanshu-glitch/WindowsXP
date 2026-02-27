import React from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../assets/Logo.jpeg";
import PowerOff from "../assets/PowerOff.png"; // adjust file name/path if different
import { RiAdminFill } from "react-icons/ri";
import { FaUser } from "react-icons/fa";

function Login() {
  const navigate = useNavigate();

  return (
    <div className="h-screen w-full flex flex-col bg-[#3c8ad6]">
      {/* Top strip */}
      <div className="h-[120px] w-full bg-[#0d5fb7]" />

      {/* Main section */}
      <div className="flex-1 w-full bg-gradient-to-b from-[#4aa0ea] to-[#2b79c8] flex items-center justify-center px-6">
        <div className="flex items-center gap-12 md:gap-20">
          {/* Logo + message */}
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

          <hr className='w-[50vh] text-white rotate-90'/>

          {/* Users */}
          <div className="flex flex-col gap-4">
            <button
              onClick={() => navigate("/user")}
              className="flex items-center gap-3 bg-white/20 hover:bg-white/30 text-white px-4 py-3 rounded-md min-w-[220px] transition"
            >
              <RiAdminFill className="text-2xl" />
              <span className="text-base font-medium">Administrator</span>
            </button>

            <button
              onClick={() => navigate("/desktop")}
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-md min-w-[220px] transition"
            >
              <FaUser className="text-xl" />
              <span className="text-base font-medium">Guest</span>
            </button>
          </div>
        </div>
      </div>


      {/* Footer (updated) */}
      <div className="h-[120px] w-full bg-[#0d5fb7] flex justify-between items-end px-6 md:px-10 py-4 text-white">
        <div className="flex items-center gap-3">
          <img src={PowerOff} alt="PowerOff" className="w-6 h-6 object-contain" />
          <div className="text-sm md:text-base">Turn off Computer</div>
        </div>

        <div className="text-[11px] md:text-sm text-right leading-snug max-w-[360px]">
          <p>After you log on, you can add and change accounts.</p>
          <p>Just go to Control Panel and click User Accounts.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;