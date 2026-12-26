
import User from "../models/User.js";
import Attempt from "../models/Attempt.js";
import Assessment from "../models/Assessment.js";
import Course from "../models/Course.js";
import Material from "../models/Material.js";
import bcrypt from "bcryptjs";

// Get All Users and User Statistics
export const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        const totalStudents = await User.countDocuments({ role: "student" });
        const totalInstructors = await User.countDocuments({ role: "instructor" });
        const totalAdmins = await User.countDocuments({ role: "admin" });

        res.json({
            totalUsers: users.length,
            totalStudents,
            totalInstructors,
            totalAdmins,
            users
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Add Instructor
export const addInstructor = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const instructor = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "instructor"
        });

        res.status(201).json({
            message: "Instructor account created successfully",
            user: {
                _id: instructor._id,
                fullName: instructor.fullName,
                email: instructor.email,
                role: instructor.role,
                isActive: instructor.isActive
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(500).json({ message: error.message });
    }
};


// Activate or Deactivate User
export const updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                message: "Please provide a valid account status"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (
            user._id.toString() === req.user._id.toString() &&
            !isActive
        ) {
            return res.status(400).json({
                message: "You cannot deactivate your own account"
            });
        }

        user.isActive = isActive;
        await user.save();

        res.json({
            message: `User ${isActive ? "activated" : "deactivated"} successfully`,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Edit User Details
export const updateUser = async (req, res) => {
    try {
        const { fullName, email } = req.body;

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            !fullName.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: user._id }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "This email is already registered"
            });
        }

        user.fullName = fullName.trim();
        user.email = normalizedEmail;

        await user.save();

        res.json({
            message: "User details updated successfully",
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This email is already registered"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};


// Delete User
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Prevent deleting the currently logged-in admin
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                message: "You cannot delete your own account"
            });
        }

        // Protect the last administrator account
        if (user.role === "admin") {
            const adminCount = await User.countDocuments({
                role: "admin"
            });

            if (adminCount <= 1) {
                return res.status(400).json({
                    message: "The last administrator account cannot be deleted"
                });
            }
        }

        // Check instructor-related records
        if (user.role === "instructor") {
            const [courseCount, assessmentCount, materialCount] =
                await Promise.all([
                    Course.countDocuments({ instructor: user._id }),
                    Assessment.countDocuments({ createdBy: user._id }),
                    Material.countDocuments({ uploadedBy: user._id })
                ]);

            if (courseCount > 0 || assessmentCount > 0 || materialCount > 0) {
                return res.status(409).json({
                    message:
                        "This instructor has associated courses, assessments, or materials. Reassign or remove those records before deleting this account."
                });
            }
        }

        // Preserve student assessment history
        if (user.role === "student") {
            const attemptCount = await Attempt.countDocuments({
                student: user._id
            });

            if (attemptCount > 0) {
                return res.status(409).json({
                    message:
                        "This student has assessment history. Their account cannot be deleted to preserve academic records."
                });
            }

            // Remove student from course enrollments and requests
            await Course.updateMany(
                {},
                {
                    $pull: {
                        students: user._id,
                        enrollmentRequests: {
                            student: user._id
                        }
                    }
                }
            );
        }

        await User.findByIdAndDelete(user._id);

        res.json({
            message: `${user.fullName}'s account deleted successfully`,
            deletedUserId: user._id
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get All Assessments and Student Results
export const getAssessmentResults = async (req, res) => {
    try {
        const assessments = await Assessment.find()
            .populate("course", "title subject")
            .populate("createdBy", "fullName email")
            .sort({ createdAt: -1 });

        const assessmentIds = assessments.map(
            assessment => assessment._id
        );

        const attempts = await Attempt.find({
            assessment: { $in: assessmentIds }
        })
            .populate("student", "fullName email")
            .sort({ submittedAt: -1 });

        const assessmentResults = assessments.map(assessment => {
            const assessmentAttempts = attempts
                .filter(
                    attempt =>
                        attempt.assessment.toString() ===
                        assessment._id.toString()
                )
                .map(attempt => ({
                    attemptId: attempt._id,
                    student: attempt.student,
                    score: attempt.isSubmitted ? attempt.score : null,
                    totalMarks: attempt.totalMarks,
                    passingMarks: assessment.passingMarks,
                    passed: attempt.isSubmitted
                        ? attempt.score >= assessment.passingMarks
                        : null,
                    status: attempt.isSubmitted
                        ? "submitted"
                        : "in_progress",
                    startedAt: attempt.startedAt,
                    submittedAt: attempt.submittedAt
                }));

            return {
                _id: assessment._id,
                title: assessment.title,
                course: assessment.course,
                instructor: assessment.createdBy,
                duration: assessment.duration,
                totalQuestions: assessment.questions.length,
                totalMarks: assessment.questions.reduce(
                    (total, question) => total + question.marks,
                    0
                ),
                passingMarks: assessment.passingMarks,
                isPublished: assessment.isPublished,
                totalAttempts: assessmentAttempts.length,
                completedAttempts: assessmentAttempts.filter(
                    attempt => attempt.status === "submitted"
                ).length,
                attempts: assessmentAttempts
            };
        });

        const allAttempts = assessmentResults.flatMap(
            assessment => assessment.attempts
        );

        const completedAttempts = allAttempts.filter(
            attempt => attempt.status === "submitted"
        );

        const passedAttempts = completedAttempts.filter(
            attempt => attempt.passed
        );

        res.json({
            totalAssessments: assessmentResults.length,
            totalAttempts: allAttempts.length,
            completedAttempts: completedAttempts.length,
            inProgressAttempts: allAttempts.length - completedAttempts.length,
            passedAttempts: passedAttempts.length,
            failedAttempts: completedAttempts.length - passedAttempts.length,
            assessments: assessmentResults
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
