import express from "express";
import {
    registerUser,
    loginUser
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Get logged-in user details
router.get("/profile", protect, (req, res) => {
    res.json({
        message: "Profile fetched successfully",
        user: req.user
    });
});

export default router;