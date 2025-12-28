import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Donation from "../models/Donation.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);

const pw = await bcrypt.hash("password", 10);

await User.deleteMany();
await Donation.deleteMany();

const donor = await User.create({ name: "Demo Donor", email: "donor@demo.com", password: pw, role: "donor" });
const ngo = await User.create({ name: "Demo NGO", email: "ngo@demo.com", password: pw, role: "ngo", verified: true });
const vol = await User.create({ name: "Demo Volunteer", email: "vol@demo.com", password: pw, role: "volunteer" });
const admin = await User.create({ name: "Admin", email: "admin@demo.com", password: pw, role: "admin" });

await Donation.create({
  donorId: donor._id,
  itemType: "food",
  quantity: "20 meals",
  description: "College fest leftover packaged meals",
  imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600",
  status: "available",
  location: { address: "Mumbai" }
});

await Donation.create({
  donorId: donor._id,
  itemType: "clothes",
  quantity: "5 bags",
  description: "Winter clothes in good condition",
  imageUrl: "https://images.unsplash.com/photo-1618354691417-9951e0e1c39e?w=600",
  status: "available",
  location: { address: "Bandra" }
});

console.log("Seed complete. Users:");
console.log("donor: donor@demo.com / password");
console.log("ngo: ngo@demo.com / password");
console.log("volunteer: vol@demo.com / password");
console.log("admin: admin@demo.com / password");
process.exit(0);
