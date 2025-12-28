import React, { useState } from "react";
import axios from "../api/axiosInstance";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userId", res.data.user.id);
      localStorage.setItem("name", res.data.user.name);


      if (res.data.user.role === "donor") navigate("/donor");
      else if (res.data.user.role === "ngo") navigate("/ngo");
      else if (res.data.user.role === "volunteer") navigate("/volunteer");
      else if (res.data.user.role === "admin") navigate("/admin");
      else if (res.data.user.role === "receiver") navigate("/receiver");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[85vh] bg-gradient-to-b from-green-50 via-white to-emerald-50 px-4">
      <form
        onSubmit={handleLogin}
        className="bg-white/95 backdrop-blur-md border border-green-100 shadow-lg rounded-2xl w-full max-w-[380px] sm:max-w-[400px] p-6 sm:p-8 transition-all"
      >
        {/* Title */}
        <h2 className="text-3xl font-extrabold text-center text-green-700 mb-6">
          Welcome Back 🌿
        </h2>
        <p className="text-gray-500 text-center text-sm mb-8">
          Log in to continue sharing kindness.
        </p>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none"
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none"
          />
        </div>

        {/* Button */}
        <button
          type="submit"
          className="w-full py-2.5 text-white font-semibold text-base rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-md transition-all"
        >
          Log In
        </button>

        {/* Link */}
        <div className="text-center text-sm mt-6 text-gray-600">
          No account?{" "}
          <Link
            to="/register"
            className="text-green-700 font-medium hover:underline"
          >
            Register
          </Link>
        </div>
      </form>
    </div>
  );
}
