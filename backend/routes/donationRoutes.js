import express from "express";
import { createDonation, updateDonationStatus, getDonations } from "../controllers/donationController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, createDonation);
router.get("/", protect, getDonations);
router.put("/:id", protect, updateDonationStatus);

export default router;
