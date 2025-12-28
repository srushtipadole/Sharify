import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/shareify.png"; // Transparent PNG

export default function Navbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-lg bg-gradient-to-r from-white via-green-50 to-emerald-100 border-b border-green-200 shadow-sm">
      <div className="container mx-auto px-6  flex justify-between items-center">
        
        {/* 🌿 Logo + Quote */}
        <Link to="/" className="flex flex-col items-start" onClick={() => setIsOpen(false)}>
          <img
            src={logo}
            alt="Shareify Logo"
            className="h-16 sm:h-20 w-auto object-contain"
          />
          
        </Link>

        {/* 🌿 Hamburger Menu (Mobile) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="sm:hidden text-green-700 focus:outline-none"
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        {/* 🌿 Navigation Links */}
        <div className="hidden sm:flex gap-6 items-center">
          <Link to="/" className="text-sm text-gray-700 hover:text-green-700 font-medium">Home</Link>

          {!localStorage.getItem("token") ? (
            <>
              <Link to="/login" className="text-sm text-gray-700 hover:text-green-700 font-medium">Login</Link>
              <Link to="/register" className="text-sm text-gray-700 hover:text-green-700 font-medium">Register</Link>
            </>
          ) : (
            <>
              {role === "donor" && <Link to="/donor" className="text-sm text-gray-700 hover:text-green-700 font-medium">Donor</Link>}
              {role === "ngo" && <Link to="/ngo" className="text-sm text-gray-700 hover:text-green-700 font-medium">NGO</Link>}
              {role === "volunteer" && <Link to="/volunteer" className="text-sm text-gray-700 hover:text-green-700 font-medium">Volunteer</Link>}
              {role === "admin" && <Link to="/admin" className="text-sm text-gray-700 hover:text-green-700 font-medium">Admin</Link>}
              <button onClick={handleLogout} className="text-sm text-red-600 hover:text-red-700 font-medium">Logout</button>
            </>
          )}
        </div>

        {/* 🌿 Mobile Dropdown */}
        {isOpen && (
          <div className="absolute top-16 right-4 bg-gradient-to-b from-green-50 via-emerald-50 to-white border border-green-200 rounded-xl shadow-md p-4 flex flex-col gap-2 text-sm font-medium text-gray-700 sm:hidden transition-all duration-300">
            <Link to="/" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">Home</Link>
            {!localStorage.getItem("token") ? (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">Login</Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">Register</Link>
              </>
            ) : (
              <>
                {role === "donor" && (
                  <Link to="/donor" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">Donor</Link>
                )}
                {role === "ngo" && (
                  <Link to="/ngo" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">NGO</Link>
                )}
                {role === "volunteer" && (
                  <Link to="/volunteer" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">Volunteer</Link>
                )}
                {role === "admin" && (
                  <Link to="/admin" onClick={() => setIsOpen(false)} className="hover:text-green-700 transition">Admin</Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-red-600 hover:text-red-700 transition text-left"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
