import Donation from "../models/Donation.js";

// 🟢 Donor creates donation
export const createDonation = async (req, res) => {
  try {
    const { type, description, location, imageUrl } = req.body;

    if (!type || !description || !location || !imageUrl) {
      return res.status(400).json({ message: "All fields (including image) are required" });
    }

    const donation = await Donation.create({
      type,
      description,
      location,
      imageUrl, // ✅ store correct image field
      donor: req.user.id,
    });

    const io = req.app.get("io");
    io.emit("newDonation", donation); // 🔥 Notify all

    res.status(201).json(donation);
  } catch (err) {
    console.error("❌ Error creating donation:", err);
    res.status(400).json({ error: err.message });
  }
};

// 🟡 NGO updates donation status OR assigns volunteer OR receiver
export const updateDonationStatus = async (req, res) => {
  try {
    const { status, volunteer, receiver, deliveryAddress, receiverContact } = req.body;

    const updated = await Donation.findByIdAndUpdate(
      req.params.id,
      {
        ...(status && { status }),
        ...(volunteer && { volunteer }),
        ...(receiver && { receiver }),
        ...(deliveryAddress && { deliveryAddress }),
        ...(receiverContact && { receiverContact }),
      },
      { new: true }
    ).populate("donor ngo volunteer receiver", "name email role");

    const io = req.app.get("io");
    io.emit("donationUpdated", updated); // 🔥 Notify all

    res.json(updated);
  } catch (err) {
    console.error("❌ Error updating donation:", err);
    res.status(400).json({ error: err.message });
  }
};

// 🔵 Get all donations (Donor, NGO, Admin, Volunteer, Receiver)
export const getDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate("donor ngo volunteer receiver", "name email role")
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (err) {
    console.error("❌ Error fetching donations:", err);
    res.status(500).json({ error: err.message });
  }
};
