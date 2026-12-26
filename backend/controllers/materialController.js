
import mongoose from "mongoose";
import fs from "fs/promises";
import path from "path";

import Material from "../models/Material.js";
import Course from "../models/Course.js";

// Upload Course Material
export const uploadMaterial = async (req, res) => {
    try {
        const { title, description, courseId } = req.body;

        if (!title || !courseId || !req.file) {
            return res.status(400).json({
                message: "Please provide a title, course and file."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID."
            });
        }

        const course = await Course.findById(courseId);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not the instructor of this course."
            });
        }

        const fileUrl = `/uploads/${req.file.filename}`;

        const fileType = req.file.originalname
            .split(".")
            .pop()
            .toUpperCase();

        const material = await Material.create({
            title,
            description,
            fileUrl,
            fileType,
            course: courseId,
            uploadedBy: req.user._id
        });

        res.status(201).json({
            message: "Learning material uploaded successfully!",
            material
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get Materials for a Course
export const getCourseMaterials = async (req, res) => {
    try {
        const courseId = req.params.courseId;

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID."
            });
        }

        const course = await Course.findById(courseId);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        const isInstructor =
            course.instructor.toString() === req.user._id.toString();

        const isAdmin = req.user.role === "admin";

        const isEnrolled = course.students.some(
            student => student.toString() === req.user._id.toString()
        );

        if (!isInstructor && !isAdmin && !isEnrolled) {
            return res.status(403).json({
                message: "You are not enrolled in this course."
            });
        }

        const materials = await Material.find({
            course: courseId
        }).populate("uploadedBy", "fullName");

        res.json({
            count: materials.length,
            materials
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Delete Course Material
export const deleteMaterial = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid material ID."
            });
        }

        const material = await Material.findById(id);

        if (!material) {
            return res.status(404).json({
                message: "Material not found."
            });
        }

        const course = await Course.findById(material.course);

        if (!course) {
            return res.status(404).json({
                message: "Associated course not found."
            });
        }

        if (
            req.user.role !== "admin" &&
            course.instructor.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "You are not authorized to delete this material."
            });
        }

        await Material.findByIdAndDelete(id);

        if (material.fileUrl) {
            const filename = path.basename(material.fileUrl);
            const filePath = path.join(process.cwd(), "uploads", filename);

            try {
                await fs.unlink(filePath);
            } catch (fileError) {
                if (fileError.code !== "ENOENT") {
                    console.error("Material file deletion error:", fileError.message);
                }
            }
        }

        res.json({
            success: true,
            message: "Learning material deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
