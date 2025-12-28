import mongoose from "mongoose";

const donationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // 🆕 receiver assigned by NGO
  type: { type: String, enum: ["food", "clothes", "books"], required: true },
  description: String,
  imageUrl: String,
  status: {
    type: String,
    enum: [
      "pending",       // Donor added
      "accepted",      // NGO accepted
      "claimed",
      "assigned",      // NGO assigned volunteer & receiver
      "picked",        // Volunteer picked up
      "in-transit",    // En route
      "delivered",     // Volunteer delivered
      "received"       // Receiver confirmed ✅
    ],
    default: "pending",
  },
  location: String, // pickup
  deliveryAddress: String, // 🆕 where volunteer should deliver
  receiverContact: String, // 🆕 phone/name of receiver contact person
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Donation", donationSchema);
