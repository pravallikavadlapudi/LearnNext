
import express from "express";

import {
    startAttempt,
    saveAnswers,
    submitAttempt,
    getStudentAnalytics
} from "../controllers/attemptController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
    "/student/analytics",
    protect,
    authorize("student"),
    getStudentAnalytics
);

router.post("/start", protect, authorize("student"), startAttempt);

router.put("/:id/answers", protect, authorize("student"), saveAnswers);

router.post("/:id/submit", protect, authorize("student"), submitAttempt);

export default router;
