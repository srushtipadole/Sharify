import { useEffect, useState } from "react";
import axios from "axios";
import useSocket from "../hooks/useSocket";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, delivered: 0, pending: 0 });
  const socketRef = useSocket();

  // 🔄 Fetch stats from backend
  const fetchStats = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/stats");
      setStats(data);
    } catch (err) {
      console.error("Error fetching stats:", err.message);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.on("donationUpdated", fetchStats);
    socket.on("newDonation", fetchStats);
    return () => {
      socket.off("donationUpdated");
      socket.off("newDonation");
    };
  }, [socketRef]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4 sm:p-6 flex flex-col items-center">
      <h1 className="text-2xl sm:text-3xl font-bold text-green-700 mb-6 text-center">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-4xl">
        {/* Total Donations */}
        <div className="bg-gradient-to-b from-green-100 to-white border border-green-200 rounded-2xl shadow-md p-5 flex flex-col items-center hover:shadow-lg transition-all duration-300">
          <h2 className="text-lg sm:text-xl font-semibold text-green-800">Total Donations</h2>
          <p className="text-4xl sm:text-5xl font-bold text-green-700 mt-2">{stats.total}</p>
        </div>

        {/* Delivered Donations */}
        <div className="bg-gradient-to-b from-emerald-100 to-white border border-green-200 rounded-2xl shadow-md p-5 flex flex-col items-center hover:shadow-lg transition-all duration-300">
          <h2 className="text-lg sm:text-xl font-semibold text-green-800">Delivered</h2>
          <p className="text-4xl sm:text-5xl font-bold text-emerald-700 mt-2">{stats.delivered}</p>
        </div>

        {/* Pending Donations */}
        <div className="bg-gradient-to-b from-yellow-100 to-white border border-yellow-200 rounded-2xl shadow-md p-5 flex flex-col items-center hover:shadow-lg transition-all duration-300">
          <h2 className="text-lg sm:text-xl font-semibold text-yellow-800">Pending</h2>
          <p className="text-4xl sm:text-5xl font-bold text-yellow-700 mt-2">{stats.pending}</p>
        </div>
      </div>
    </div>
  );
}
