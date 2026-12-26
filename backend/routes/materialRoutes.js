
import express from "express";

import {
    uploadMaterial,
    getCourseMaterials,
    deleteMaterial
} from "../controllers/materialController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Upload material
router.post(
    "/",
    protect,
    authorize("instructor"),
    upload.single("file"),
    uploadMaterial
);

// View course materials
router.get(
    "/course/:courseId",
    protect,
    getCourseMaterials
);

// Delete material
router.delete(
    "/:id",
    protect,
    authorize("instructor", "admin"),
    deleteMaterial
);

export default router;
