import express from "express";
import { register, login,getVolunteers ,getReceivers} from "../controllers/authController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.get("/volunteers", protect, authorize("ngo", "admin"), getVolunteers);
router.get("/receivers", protect, authorize("ngo", "admin"), getReceivers);
export default router;
