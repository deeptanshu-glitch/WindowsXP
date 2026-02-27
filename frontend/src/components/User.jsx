import React, { useState } from "react";
import Logo from "../assets/Logo.jpeg";
import PowerOff from "../assets/PowerOff.png";
import { RiAdminFill } from "react-icons/ri";
import { FaUser } from "react-icons/fa";

function Login() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // Replace URL with your backend API endpoint
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData), // sends { username, password } to backend
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Login failed");
      }

      setMessage("Login successful");
      console.log("Backend response:", data);
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#3c8ad6]">
      {/* Top strip */}
      <div className="h-[120px] w-full bg-[#0d5fb7]" />

      {/* Main section */}
      <div className="flex-1 w-full bg-gradient-to-b from-[#4aa0ea] to-[#2b79c8] flex items-center justify-center px-6">
        <div className="flex items-center gap-10 md:gap-16">
          {/* Logo + text */}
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

          {/* Vertical divider */}
          <div className="h-[180px] w-px bg-white/60" />

          {/* Login form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white/15 backdrop-blur-sm p-5 rounded-md w-[280px] text-white"
          >
            <h2 className="text-lg font-semibold mb-4">Login</h2>

            <label className="block mb-1 text-sm">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              className="w-full mb-3 px-3 py-2 rounded bg-white/90 text-black outline-none"
              required
            />

            <label className="block mb-1 text-sm">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="w-full mb-4 px-3 py-2 rounded bg-white/90 text-black outline-none"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0d5fb7] hover:bg-[#0b4f96] py-2 rounded font-medium disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>

            {message && <p className="mt-3 text-sm">{message}</p>}

            <div className="mt-4 flex items-center gap-3 text-sm opacity-90">
              <RiAdminFill />
              <span>Administrator</span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-sm opacity-90">
              <FaUser />
              <span>Guest</span>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="h-[120px] w-full bg-[#0d5fb7] flex justify-between items-end px-6 md:px-10 py-4 text-white">
        <div className="flex items-center gap-3">
          <img src={PowerOff} alt="PowerOff" className="w-6 h-6 object-contain" />
          <span className="text-sm md:text-base">Turn off Computer</span>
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