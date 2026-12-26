
import express from "express";

import {
    getUsers,
    addInstructor,
    updateUserStatus,
    updateUser,
    deleteUser,
    getAssessmentResults
} from "../controllers/adminController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// User Management
router.get("/users", protect, authorize("admin"), getUsers);

router.post(
    "/instructors",
    protect,
    authorize("admin"),
    addInstructor
);

router.patch(
    "/users/:id/status",
    protect,
    authorize("admin"),
    updateUserStatus
);

router.patch(
    "/users/:id",
    protect,
    authorize("admin"),
    updateUser
);

router.delete(
    "/users/:id",
    protect,
    authorize("admin"),
    deleteUser
);

// Assessment and Student Results
router.get(
    "/assessment-results",
    protect,
    authorize("admin"),
    getAssessmentResults
);

export default router;
