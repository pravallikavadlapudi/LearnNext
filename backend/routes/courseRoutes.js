
import express from "express";

import {
    createCourse,
    getCourses,
    getCourseById,
    enrollStudent,
    getEnrollmentRequests,
    reviewEnrollmentRequest,
    updateCourseInstructor
} from "../controllers/courseController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin creates courses
router.post("/", protect, authorize("admin"), createCourse);

// Logged-in users view available courses
router.get("/", protect, getCourses);

// Instructor views pending enrollment requests
router.get(
    "/instructor/enrollment-requests",
    protect,
    authorize("instructor"),
    getEnrollmentRequests
);

// Admin changes course instructor
router.patch(
    "/:id/instructor",
    protect,
    authorize("admin"),
    updateCourseInstructor
);

// Student requests enrollment
router.post(
    "/:id/enroll",
    protect,
    authorize("student"),
    enrollStudent
);

// Instructor approves or rejects an enrollment request
router.put(
    "/:id/enrollment-requests/:requestId",
    protect,
    authorize("instructor"),
    reviewEnrollmentRequest
);

// Get a single course
router.get("/:id", protect, getCourseById);

export default router;
