import { useEffect, useState } from "react";
import axios from "axios";
import useSocket from "../hooks/useSocket";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// ✅ Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function NGODashboard() {
  const [donations, setDonations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [filter, setFilter] = useState("");
  const [volunteerLocations, setVolunteerLocations] = useState({});
  const socketRef = useSocket();

  const token = localStorage.getItem("token");

  // 🟢 Fetch donations
  const fetchDonations = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/donations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDonations(data);
    } catch (err) {
      console.error("Error fetching donations:", err);
    }
  };

  // 🟢 Fetch volunteers
  const fetchVolunteers = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:5000/api/auth/volunteers",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVolunteers(data);
    } catch (err) {
      console.error("Error fetching volunteers:", err);
    }
  };

  useEffect(() => {
    fetchDonations();
    fetchVolunteers();
  }, []);

  // 🔄 Socket updates
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.on("locationUpdate", (data) => {
      setVolunteerLocations((prev) => ({
        ...prev,
        [data.id]: {name:data.name, lat: data.lat, lng: data.lng, timestamp: new Date() },
      }));
    });

    socket.on("donationUpdated", fetchDonations);
    socket.on("newDonation", fetchDonations);

    return () => {
      socket.off("locationUpdate");
      socket.off("donationUpdated");
      socket.off("newDonation");
    };
  }, [socketRef]);

  // 🟢 Update donation
  const handleUpdate = async (id, body) => {
    try {
      await axios.put(`http://localhost:5000/api/donations/${id}`, body, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchDonations();
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  const filtered = filter
    ? donations.filter((d) => d.status === filter)
    : donations;

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 px-4 py-6 sm:px-8">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-green-700 mb-6 text-center">
        🌿 NGO Dashboard
      </h1>

      {/* 🗺️ Live Volunteer Map */}
      <div className="bg-white/90 border border-green-100 rounded-3xl shadow-lg mb-8 p-4 sm:p-6 backdrop-blur-sm">
        <h2 className="text-xl font-semibold text-green-700 mb-3 text-center">
          📍 Live Volunteer Locations
        </h2>

        <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden">
          <MapContainer
            center={[20.5937, 78.9629]} // India center
            zoom={5}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {Object.entries(volunteerLocations).map(([id, loc]) => (
              <Marker key={id} position={[loc.lat, loc.lng]}>
                <Popup>
                  <div className="text-sm">
                    <p><strong>{loc.name || "Volunteer"}</strong></p>

                    <p>
                      <strong>Last Updated:</strong>{" "}
                      {new Date(loc.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {Object.keys(volunteerLocations).length === 0 && (
          <p className="text-center text-gray-500 mt-3 text-sm">
            No volunteers currently sharing location.
          </p>
        )}
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-3">
        <p className="text-gray-600 text-sm sm:text-base">
          Manage and track donations in real time.
        </p>
        <select
          className="border border-green-200 p-2.5 rounded-xl text-sm sm:text-base focus:ring-2 focus:ring-green-400 outline-none"
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Donations</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="claimed">Claimed</option>
          <option value="assigned">Assigned</option>
          <option value="in-transit">In Transit</option>
          <option value="delivered">Delivered</option>
        </select>
      </div>

      {/* 📦 Donations Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length === 0 ? (
          <p className="text-gray-500 text-center col-span-full">
            No donations found.
          </p>
        ) : (
          filtered.map((d) => (
            <div
              key={d._id}
              className="bg-white border border-green-100 rounded-2xl shadow-sm hover:shadow-md transition p-4 sm:p-5"
            >
              {d.imageUrl ? (
                <img
                  src={d.imageUrl}
                  alt={d.description}
                  className="w-full h-40 sm:h-44 object-cover rounded-xl mb-3"
                />
              ) : (
                <div className="w-full h-40 sm:h-44 bg-gray-100 flex items-center justify-center text-gray-400 rounded-xl mb-3">
                  No Image
                </div>
              )}

              <h3 className="font-bold text-green-700 text-lg capitalize">
                {d.type}
              </h3>
              <p className="text-gray-700 text-sm mt-1">{d.description}</p>
              <p className="text-xs text-gray-500 mt-1">📍 {d.location}</p>

              {d.volunteer && (
                <p className="text-sm text-blue-600 mt-2">
                  👷 Volunteer:{" "}
                  <span className="font-medium">{d.volunteer.name}</span>
                </p>
              )}
              {d.receiver && (
                <p className="text-sm text-purple-600">
                  🎯 Receiver:{" "}
                  <span className="font-medium">{d.receiver.name}</span>
                </p>
              )}
              {d.deliveryAddress && (
                <p className="text-xs text-gray-500 mt-1">
                  🚚 Delivery: {d.deliveryAddress}
                </p>
              )}

              <div className="mt-2 text-sm">
                Status:{" "}
                <span className="font-semibold capitalize text-green-700">
                  {d.status}
                </span>
              </div>

              {/* Actions */}
              <div className="mt-4 space-y-2">
                {d.status === "pending" && (
                  <button
                    onClick={() => handleUpdate(d._id, { status: "accepted" })}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-semibold transition"
                  >
                    ✅ Accept Donation
                  </button>
                )}
                {(d.status === "accepted" || d.status === "claimed") && (
                  <select
                    onChange={(e) =>
                      handleUpdate(d._id, {
                        status: "assigned",
                        volunteer: e.target.value,
                      })
                    }
                    className="w-full border border-green-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-green-400 outline-none"
                  >
                    <option value="">Assign Volunteer</option>
                    {volunteers.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                )}
                {d.status === "in-transit" && (
                  <button
                    onClick={() => handleUpdate(d._id, { status: "delivered" })}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold transition"
                  >
                    ✅ Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
