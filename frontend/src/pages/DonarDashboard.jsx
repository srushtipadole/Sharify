import { useState, useEffect } from "react";
import axios from "../api/axiosInstance";

export default function DonorDashboard() {
  const [form, setForm] = useState({
    type: "food",
    description: "",
    location: "",
    imageUrl: "",
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [donations, setDonations] = useState([]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fetchDonations = async () => {
    try {
      const { data } = await axios.get("/donations", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const userId = localStorage.getItem("userId");
      setDonations(data.filter((d) => d.donor?._id === userId));
    } catch (err) {
      console.error("Error fetching donations:", err);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      const { data } = await axios.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm({ ...form, imageUrl: data.imageUrl });
    } catch (err) {
      alert("❌ Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.description || !form.location || !form.imageUrl) {
      alert("⚠️ Please fill all fields and upload an image!");
      return;
    }

    try {
      setLoading(true);
      await axios.post("/donations", form, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert("✅ Donation added successfully!");
      setForm({ type: "food", description: "", location: "", imageUrl: "" });
      fetchDonations();
    } catch (err) {
      alert("❌ Failed to add donation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 p-3 sm:p-6 md:p-8">
      {/* 🧾 Donation Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-lg mx-auto bg-white/95 border border-green-100 rounded-3xl shadow-md px-5 py-6 sm:px-8 sm:py-8 md:px-10 md:py-10 backdrop-blur-md"
      >
        {/* Header */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-green-700 mb-4">
          🌱 Add New Donation
        </h2>
        <p className="text-center text-gray-500 mb-6 text-sm sm:text-base">
          Make a difference by donating food, clothes, or books.
        </p>

        {/* Type */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Donation Type
          </label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none text-sm sm:text-base"
          >
            <option value="food">🍱 Food</option>
            <option value="clothes">👕 Clothes</option>
            <option value="books">📚 Books</option>
            <option value="other">🎁 Others</option>
          </select>
        </div>

        {/* Description */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            placeholder="e.g. 10 meal packs or 5 bags of clothes"
            className="w-full border border-gray-200 rounded-xl p-2.5 sm:p-3 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none resize-none"
          />
        </div>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Upload Image
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="flex-1 border border-gray-200 rounded-xl p-2.5 sm:p-2.5 text-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:font-medium file:bg-green-100 file:text-green-700 hover:file:bg-green-200"
            />
            {uploading && (
              <p className="text-blue-500 text-xs sm:text-sm mt-1 sm:mt-0 animate-pulse">
                Uploading...
              </p>
            )}
          </div>

          {form.imageUrl && (
            <img
              src={form.imageUrl}
              alt="preview"
              className="w-full h-36 sm:h-40 object-cover rounded-xl mt-3 shadow-sm"
            />
          )}
        </div>

        {/* Location */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Pickup Location
          </label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Enter pickup address"
            className="w-full border border-gray-200 rounded-xl p-2.5 sm:p-3 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2.5 sm:py-3 text-base font-semibold rounded-xl text-white transition-all shadow-md ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
          }`}
        >
          {loading ? "Submitting..." : "Submit Donation"}
        </button>
      </form>

      {/* 📦 Donations List */}
      <div className="max-w-5xl mx-auto mt-10 sm:mt-12">
        <h3 className="text-xl sm:text-2xl font-bold text-green-700 mb-5 text-center">
          Your Previous Donations
        </h3>

        {donations.length === 0 ? (
          <p className="text-center text-gray-500">No donations yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {donations.map((d) => (
              <div
                key={d._id}
                className="bg-white border border-green-100 rounded-2xl shadow-sm hover:shadow-md transition p-4"
              >
                {d.imageUrl && (
                  <img
                    src={d.imageUrl}
                    alt={d.description}
                    className="w-full h-36 object-cover rounded-lg mb-3"
                  />
                )}
                <h4 className="font-bold text-green-700 capitalize text-lg">
                  {d.type}
                </h4>
                <p className="text-gray-700 mt-1 text-sm sm:text-base">
                  {d.description}
                </p>
                <p className="text-sm text-gray-500 mt-1">📍 {d.location}</p>
                <p className="text-xs text-gray-400 mt-1">
                  🕒 {new Date(d.createdAt).toLocaleString()}
                </p>
                <span
                  className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold ${
                    d.status === "delivered"
                      ? "bg-green-100 text-green-700"
                      : d.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {d.status?.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
