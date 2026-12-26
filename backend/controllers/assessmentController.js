
import mongoose from "mongoose";
import Assessment from "../models/Assessment.js";
import Attempt from "../models/Attempt.js";
import Course from "../models/Course.js";
import { generateQuestions } from "../services/aiService.js";

// Create Assessment
export const createAssessment = async (req, res) => {
    try {
        const {
            title,
            description,
            courseId,
            questions,
            duration,
            passingMarks
        } = req.body;

        if (!title || !courseId || !questions?.length || !duration || passingMarks == null) {
            return res.status(400).json({
                message: "Please provide all required assessment details"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(courseId);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not the instructor of this course"
            });
        }

        const assessment = await Assessment.create({
            title,
            description,
            course: courseId,
            questions,
            duration,
            passingMarks,
            createdBy: req.user._id
        });

        res.status(201).json({
            message: "Assessment created successfully",
            assessment
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get Assessments with Role-Based Question Details
export const getAssessments = async (req, res) => {
    try {
        const { courseId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(courseId);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found"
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
                message: "You do not have access to this course"
            });
        }

        const filter = { course: courseId };

        if (req.user.role === "student") {
            filter.isPublished = true;
        }

        const assessments = await Assessment.find(filter)
            .populate("createdBy", "fullName");

        let formattedAssessments = assessments;

        if (req.user.role === "student") {
            const attempts = await Attempt.find({
                student: req.user._id,
                assessment: {
                    $in: assessments.map(item => item._id)
                }
            });

            formattedAssessments = assessments.map(assessment => {
                const attempt = attempts.find(
                    item =>
                        item.assessment.toString() ===
                        assessment._id.toString()
                );

                let status = "not_attempted";

                if (attempt?.isSubmitted) {
                    status = "completed";
                } else if (attempt) {
                    status =
                        Date.now() >= attempt.expiresAt.getTime()
                            ? "expired"
                            : "in_progress";
                }

                const safeAssessment = assessment.toObject();

                safeAssessment.questions = safeAssessment.questions.map(
                    question => ({
                        _id: question._id,
                        questionText: question.questionText,
                        options: question.options,
                        topic: question.topic,
                        difficulty: question.difficulty,
                        marks: question.marks
                    })
                );

                return {
                    ...safeAssessment,
                    status,
                    score: attempt?.isSubmitted
                        ? attempt.score
                        : null,
                    totalMarks: attempt?.isSubmitted
                        ? attempt.totalMarks
                        : null
                };
            });
        }

        res.json({
            count: formattedAssessments.length,
            assessments: formattedAssessments
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Publish Assessment
export const publishAssessment = async (req, res) => {
    try {
        const assessment = await Assessment.findById(req.params.id);

        if (!assessment) {
            return res.status(404).json({
                message: "Assessment not found"
            });
        }

        const course = await Course.findById(assessment.course);

        if (
            req.user.role !== "admin" &&
            course.instructor.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "You are not authorized to publish this assessment"
            });
        }

        assessment.isPublished = true;
        await assessment.save();

        res.json({
            message: "Assessment published successfully",
            assessment
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Generate Assessment Questions Using AI
export const generateAIQuestions = async (req, res) => {
    try {
        const {
            title,
            description,
            courseId,
            topic,
            difficulty,
            numberOfQuestions,
            duration,
            passingMarks,
            materialContent
        } = req.body;

        if (
            !title ||
            !courseId ||
            !topic ||
            !difficulty ||
            !numberOfQuestions ||
            !duration ||
            passingMarks == null
        ) {
            return res.status(400).json({
                message: "Please provide all required assessment details"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        if (!["easy", "medium", "hard"].includes(difficulty)) {
            return res.status(400).json({
                message: "Invalid difficulty level"
            });
        }

        if (
            !Number.isInteger(Number(numberOfQuestions)) ||
            Number(numberOfQuestions) < 1 ||
            Number(numberOfQuestions) > 20
        ) {
            return res.status(400).json({
                message: "Generate between 1 and 20 questions"
            });
        }

        const course = await Course.findById(courseId);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not the instructor of this course"
            });
        }

        const questions = await generateQuestions({
            topic,
            difficulty,
            numberOfQuestions: Number(numberOfQuestions),
            materialContent
        });

        if (
            !Array.isArray(questions) ||
            questions.length !== Number(numberOfQuestions)
        ) {
            return res.status(502).json({
                message: "AI did not generate the expected number of questions. Please try again."
            });
        }

        for (const question of questions) {
            if (
                !question.questionText ||
                !Array.isArray(question.options) ||
                question.options.length !== 4 ||
                !question.options.includes(question.correctAnswer) ||
                !question.explanation
            ) {
                return res.status(502).json({
                    message: "AI generated an invalid question. Please try again."
                });
            }
        }

        const assessment = await Assessment.create({
            title,
            description,
            course: courseId,
            questions,
            duration,
            passingMarks,
            createdBy: req.user._id,
            isPublished: false
        });

        res.status(201).json({
            message: "AI questions generated successfully. Review before publishing.",
            assessment
        });

    } catch (error) {
        console.error("AI Assessment Error:", error.message);

        res.status(500).json({
            message: "Failed to generate AI questions. Please check your Gemini API configuration and try again."
        });
    }
};


// Edit Assessment Before Publishing
export const updateAssessment = async (req, res) => {
    try {
        const {
            title,
            description,
            questions,
            duration,
            passingMarks
        } = req.body;

        const assessment = await Assessment.findById(req.params.id);

        if (!assessment) {
            return res.status(404).json({
                message: "Assessment not found"
            });
        }

        if (assessment.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot edit this assessment"
            });
        }

        if (assessment.isPublished) {
            return res.status(400).json({
                message: "Published assessments cannot be edited"
            });
        }

        if (questions !== undefined) {
            if (!Array.isArray(questions) || questions.length === 0) {
                return res.status(400).json({
                    message: "At least one question is required"
                });
            }

            for (const question of questions) {
                if (
                    !question.questionText ||
                    !Array.isArray(question.options) ||
                    question.options.length !== 4 ||
                    !question.options.includes(question.correctAnswer) ||
                    !question.explanation
                ) {
                    return res.status(400).json({
                        message: "Please check the question details"
                    });
                }
            }

            assessment.questions = questions;
        }

        if (title !== undefined) assessment.title = title;
        if (description !== undefined) assessment.description = description;
        if (duration !== undefined) assessment.duration = duration;
        if (passingMarks !== undefined) assessment.passingMarks = passingMarks;

        await assessment.save();

        res.json({
            message: "Assessment updated successfully",
            assessment
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Delete Assessment
export const deleteAssessment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid assessment ID"
            });
        }

        const assessment = await Assessment.findById(id);

        if (!assessment) {
            return res.status(404).json({
                message: "Assessment not found"
            });
        }

        const course = await Course.findById(assessment.course);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (
            course.instructor.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "You are not authorized to delete this assessment"
            });
        }

        const existingAttempts = await Attempt.exists({
            assessment: assessment._id
        });

        if (existingAttempts) {
            return res.status(409).json({
                message: "This assessment cannot be deleted because students have already started or submitted attempts. Student performance records are protected."
            });
        }

        await Assessment.findByIdAndDelete(id);

        res.json({
            message: "Assessment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
