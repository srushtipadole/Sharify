import React, { useState } from "react";
import axios from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "donor",
  });
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/auth/register", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userId", res.data.user.id);

      if (res.data.user.role === "donor") navigate("/donor");
      else if (res.data.user.role === "ngo") navigate("/ngo");
      else if (res.data.user.role === "volunteer") navigate("/volunteer");
      else if (res.data.user.role === "receiver") navigate("/receiver");
      else if (res.data.user.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 via-white to-emerald-50 px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm sm:max-w-md bg-white/90 border border-green-100 rounded-2xl shadow-lg p-6 sm:p-8 backdrop-blur-sm"
      >
        {/* Header */}
        <h2 className="text-3xl font-extrabold text-center text-green-700 mb-4">
          Create Account
        </h2>
        <p className="text-center text-gray-500 mb-6 text-sm sm:text-base">
          Join the community and make a difference 🌱
        </p>

        {/* Inputs */}
        <input
          className="w-full border border-gray-200 rounded-xl p-3 mb-3 focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none text-sm"
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="email"
          className="w-full border border-gray-200 rounded-xl p-3 mb-3 focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none text-sm"
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          className="w-full border border-gray-200 rounded-xl p-3 mb-3 focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none text-sm"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />

        {/* Role */}
        <select
          className="w-full border border-gray-200 rounded-xl p-3 mb-4 focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none text-sm"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="donor">Donor</option>
          <option value="ngo">NGO</option>
          <option value="volunteer">Volunteer</option>
          <option value="receiver">Receiver</option>
        </select>

        {/* Button */}
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-2.5 rounded-xl shadow-md hover:opacity-90 transition text-sm sm:text-base"
        >
          Register
        </button>

        {/* Already have account */}
        <p className="text-center text-gray-600 mt-4 text-sm">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-green-600 hover:underline cursor-pointer"
          >
            Login here
          </span>
        </p>
      </form>
    </div>
  );
}
