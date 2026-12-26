
import express from "express";

import {
    createAssessment,
    getAssessments,
    publishAssessment,
    generateAIQuestions,
    updateAssessment,
    deleteAssessment
} from "../controllers/assessmentController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Instructor creates an assessment
router.post(
    "/",
    protect,
    authorize("instructor"),
    createAssessment
);

// Get assessments for a course
router.get(
    "/course/:courseId",
    protect,
    getAssessments
);

// Publish an assessment
router.patch(
    "/:id/publish",
    protect,
    authorize("instructor", "admin"),
    publishAssessment
);

// Generate AI Assessment
router.post(
    "/generate-ai",
    protect,
    authorize("instructor"),
    generateAIQuestions
);

// Update assessment
router.put(
    "/:id",
    protect,
    authorize("instructor"),
    updateAssessment
);

// Delete assessment
router.delete(
    "/:id",
    protect,
    authorize("instructor"),
    deleteAssessment
);

export default router;
