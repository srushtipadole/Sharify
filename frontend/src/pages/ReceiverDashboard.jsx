import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import useSocket from "../hooks/useSocket";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function ReceiverDashboard() {
  const [available, setAvailable] = useState([]);
  const [claimed, setClaimed] = useState([]);
  const [showForm, setShowForm] = useState(null);
  const [form, setForm] = useState({ deliveryAddress: "", receiverContact: "" });
  const [volunteerLocations, setVolunteerLocations] = useState({});
  const socketRef = useSocket();

  const fetchDonations = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      const { data } = await axios.get("/donations", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const availableList = data.filter(
        (d) => d.status === "accepted" && !d.receiver
      );
      const claimedList = data.filter(
        (d) => d.receiver && d.receiver._id === userId
      );

      setAvailable(availableList);
      setClaimed(claimedList);
    } catch (err) {
      console.error("Error fetching donations:", err);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  // 🔄 Socket listeners
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.on("donationUpdated", fetchDonations);
    socket.on("newDonation", fetchDonations);

    socket.on("locationUpdate", (data) => {
      setVolunteerLocations((prev) => ({
        ...prev,
        [String(data.id)]: {
          name: data.name,
          lat: data.lat,
          lng: data.lng,
          timestamp: new Date(),
        },
      }));
    });

    return () => {
      socket.off("donationUpdated");
      socket.off("newDonation");
      socket.off("locationUpdate");
    };
  }, [socketRef]);

  const claimDonation = async (id) => {
    if (!form.deliveryAddress || !form.receiverContact) {
      alert("⚠️ Please fill delivery address and contact!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const receiverId = localStorage.getItem("userId");

      await axios.put(
        `/donations/${id}`,
        {
          receiver: receiverId,
          status: "claimed",
          deliveryAddress: form.deliveryAddress,
          receiverContact: form.receiverContact,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("✅ Donation claimed successfully!");
      setShowForm(null);
      setForm({ deliveryAddress: "", receiverContact: "" });
      fetchDonations();
    } catch (err) {
      console.error("Claim error:", err);
      alert("❌ Failed to claim donation");
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "accepted":
        return "bg-yellow-100 text-yellow-700";
      case "assigned":
        return "bg-blue-100 text-blue-700";
      case "picked":
        return "bg-purple-100 text-purple-700";
      case "in-transit":
        return "bg-orange-100 text-orange-700";
      case "delivered":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 px-4 py-6 sm:px-8">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-green-700 text-center mb-8">
        🎁 Receiver Dashboard
      </h1>

      {/* 🟢 Available Donations */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-green-600 mb-4 text-center sm:text-left">
          Available Donations
        </h2>

        {available.length === 0 ? (
          <p className="text-gray-500 text-center sm:text-left">
            No available donations right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {available.map((d) => (
              <div
                key={d._id}
                className="bg-white border border-green-100 rounded-2xl shadow-sm hover:shadow-md transition p-4"
              >
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.description}
                    className="w-full h-40 sm:h-48 object-cover rounded-xl mb-3"
                  />
                ) : (
                  <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-400 rounded-xl mb-3">
                    No Image
                  </div>
                )}

                <h3 className="font-bold text-green-700 text-lg capitalize">
                  {d.type}
                </h3>
                <p className="text-gray-700 text-sm mt-1">{d.description}</p>
                <p className="text-xs text-gray-500 mt-1">📍 {d.location}</p>

                <span
                  className={`inline-block mt-2 px-2 py-1 text-xs rounded-full font-medium ${statusColor(
                    d.status
                  )}`}
                >
                  {d.status}
                </span>

                {showForm === d._id ? (
                  <div className="mt-3">
                    <input
                      placeholder="Delivery address"
                      value={form.deliveryAddress}
                      onChange={(e) =>
                        setForm({ ...form, deliveryAddress: e.target.value })
                      }
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm mb-2 focus:ring-2 focus:ring-green-400 outline-none"
                    />
                    <input
                      placeholder="Contact info"
                      value={form.receiverContact}
                      onChange={(e) =>
                        setForm({ ...form, receiverContact: e.target.value })
                      }
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm mb-2 focus:ring-2 focus:ring-green-400 outline-none"
                    />
                    <button
                      onClick={() => claimDonation(d._id)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-semibold transition"
                    >
                      Confirm Claim
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowForm(d._id)}
                    className="w-full mt-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-2 rounded-lg text-sm font-semibold transition"
                  >
                    Claim Donation
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 📦 Claimed Donations */}
      <section>
        <h2 className="text-2xl font-semibold text-green-600 mb-4 text-center sm:text-left">
          Your Claimed Donations
        </h2>

        {claimed.length === 0 ? (
          <p className="text-gray-500 text-center sm:text-left">
            You haven’t claimed any donations yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {claimed.map((d) => (
              <div
                key={d._id}
                className="bg-white border border-green-100 rounded-2xl shadow-sm hover:shadow-md transition p-4"
              >
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={d.description}
                    className="w-full h-40 sm:h-48 object-cover rounded-xl mb-3"
                  />
                ) : (
                  <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-400 rounded-xl mb-3">
                    No Image
                  </div>
                )}
                <h3 className="font-bold text-green-700 text-lg capitalize">
                  {d.type}
                </h3>
                <p className="text-gray-700 text-sm mt-1">{d.description}</p>
                <p
                  className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${statusColor(
                    d.status
                  )}`}
                >
                  {d.status}
                </p>

                {d.volunteer && (
                  <p className="text-sm text-blue-600 mt-2">
                    👷 Volunteer: <span StringclassName="font-medium">{d.volunteer.name}</span>
                  </p>
                )}

                {/* 🗺️ Volunteer Live Location */}
                {d.volunteer && volunteerLocations[String(d.volunteer._id)] && (
                  <div className="mt-3 w-full h-56 sm:h-64 rounded-xl overflow-hidden">
                    <MapContainer
                      center={[
                        volunteerLocations[String(d.volunteer._id)].lat,
                        volunteerLocations[String(d.volunteer._id)].lng,
                      ]}
                      zoom={14}
                      style={{ height: "100%", width: "100%" }}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker
                        position={[
                          volunteerLocations[String(d.volunteer._id)].lat,
                          volunteerLocations[String(d.volunteer._id)].lng,
                        ]}
                      >
                        <Popup>
                          {volunteerLocations[String(d.volunteer._id)].name} (Volunteer)
                          <br />
                          Last updated:{" "}
                          {new Date(
                            volunteerLocations[String(d.volunteer._id)].timestamp
                          ).toLocaleTimeString()}
                        </Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
