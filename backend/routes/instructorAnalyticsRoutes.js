
import express from "express";

import {
    getInstructorAnalytics
} from "../controllers/instructorAnalyticsController.js";

import {
    protect,
    authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
    "/",
    protect,
    authorize("instructor"),
    getInstructorAnalytics
);

export default router;
