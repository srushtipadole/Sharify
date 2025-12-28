import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import useSocket from "../hooks/useSocket";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Custom marker icon fix for Leaflet in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function VolunteerDashboard() {
  const [tasks, setTasks] = useState([]);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState("");
  const socketRef = useSocket();

  // 🧭 Fetch human-readable address from coordinates
  const fetchAddress = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      return data.display_name || "Unknown location";
    } catch (err) {
      console.error("Address lookup failed:", err);
      return "Unknown location";
    }
  };

  // 🟢 Fetch assigned tasks
  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      const { data } = await axios.get("/donations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const assigned = data.filter(
        (d) => d.volunteer && d.volunteer._id === userId
      );
      setTasks(assigned);
    } catch (err) {
      console.error("❌ Error fetching tasks:", err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // 🛰️ Send volunteer's live location and get readable address
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const updateLocation = async () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const coords = {
              id: localStorage.getItem("userId"),
              name: localStorage.getItem("name"),
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            };
            setLocation(coords);
            socket.emit("volunteerLocation", coords);

            // Get readable address
            const addr = await fetchAddress(coords.lat, coords.lng);
            setAddress(addr);
          },
          (err) => console.error("Location error:", err.message)
        );
      }
    };

    // Update every 15 seconds
    updateLocation();
    const interval = setInterval(updateLocation, 15000);
    return () => clearInterval(interval);
  }, [socketRef]);

  // 🚚 Update task status
  const updateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `/donations/${id}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks();
    } catch (err) {
      console.error("❌ Error updating status:", err);
      alert("Failed to update status");
    }
  };

  return (
    <div className="min-h-screen bg-green-50 p-4 sm:p-6">
      <h1 className="text-3xl font-bold text-green-700 mb-4 text-center">
        Volunteer Dashboard
      </h1>

      {/* 🗺️ Live Location Section */}
      {location && (
        <div className="mb-6 bg-white rounded-xl shadow-md p-4 text-sm sm:text-base">
          <p className="text-gray-700 mb-2">
            <strong>📍 Coordinates:</strong>{" "}
            {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
          <p className="text-gray-700 mb-3">
            <strong>📫 Address:</strong> {address}
          </p>

          {/* Map */}
          <div className="w-full h-60 sm:h-72 rounded-lg overflow-hidden">
            <MapContainer
              center={[location.lat, location.lng]}
              zoom={15}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[location.lat, location.lng]}>
                <Popup>Your Live Location 🚶‍♂️</Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      )}

      {/* 🚚 Assigned Deliveries */}
      {tasks.length === 0 ? (
        <p className="text-gray-500 text-center">No assigned deliveries yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((t) => (
            <div
              key={t._id}
              className="bg-white border rounded-xl shadow p-4 hover:shadow-lg transition"
            >
              {t.image || t.imageUrl ? (
                <img
                  src={t.image || t.imageUrl}
                  alt={t.description}
                  className="w-full h-40 object-cover rounded mb-3"
                />
              ) : (
                <div className="w-full h-40 bg-gray-200 flex items-center justify-center text-gray-500 mb-3">
                  No Image
                </div>
              )}

              <h3 className="font-bold text-green-700 text-lg capitalize">
                {t.type}
              </h3>
              <p className="text-gray-700">{t.description}</p>

              <div className="mt-3 text-sm text-gray-600 space-y-1">
                <p>📦 <span className="font-semibold">Pickup:</span> {t.location || "N/A"}</p>
                <p>🎯 <span className="font-semibold">Delivery:</span> {t.deliveryAddress || "Not provided"}</p>
                <p>📞 <span className="font-semibold">Receiver:</span> {t.receiverContact || "Not available"}</p>
              </div>

              <p className="mt-3 text-gray-700">
                Status:{" "}
                <span className="font-semibold text-green-700 uppercase">
                  {t.status}
                </span>
              </p>

              <div className="mt-3 space-y-2">
                {t.status === "assigned" && (
                  <button
                    onClick={() => updateStatus(t._id, "picked")}
                    className="bg-yellow-500 text-white px-4 py-2 rounded w-full"
                  >
                    ✅ Mark as Picked
                  </button>
                )}
                {t.status === "picked" && (
                  <button
                    onClick={() => updateStatus(t._id, "in-transit")}
                    className="bg-blue-500 text-white px-4 py-2 rounded w-full"
                  >
                    🚚 Mark In Transit
                  </button>
                )}
                {t.status === "in-transit" && (
                  <button
                    onClick={() => updateStatus(t._id, "delivered")}
                    className="bg-green-600 text-white px-4 py-2 rounded w-full"
                  >
                    🎉 Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
