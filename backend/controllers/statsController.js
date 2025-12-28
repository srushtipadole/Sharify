import Donation from "../models/Donation.js";

export const getStats = async (req, res) => {
  const total = await Donation.countDocuments();
  const delivered = await Donation.countDocuments({ status: "delivered" });
  const pending = await Donation.countDocuments({ status: "pending" });

  res.json({ total, delivered, pending });
};
