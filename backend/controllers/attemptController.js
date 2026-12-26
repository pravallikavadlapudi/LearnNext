
import mongoose from "mongoose";
import Attempt from "../models/Attempt.js";
import Assessment from "../models/Assessment.js";
import Course from "../models/Course.js";
import Material from "../models/Material.js";

// Start or Resume an Assessment
export const startAttempt = async (req, res) => {
    try {
        const { assessmentId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
            return res.status(400).json({
                message: "Invalid assessment ID"
            });
        }

        const assessment = await Assessment.findById(assessmentId);

        if (!assessment || !assessment.isPublished) {
            return res.status(404).json({
                message: "Assessment not found or not published"
            });
        }

        const course = await Course.findById(assessment.course);

        const isEnrolled = course?.students.some(
            student => student.toString() === req.user._id.toString()
        );

        if (!isEnrolled) {
            return res.status(403).json({
                message: "You are not enrolled in this course"
            });
        }

        const safeQuestions = assessment.questions.map(question => ({
            _id: question._id,
            questionText: question.questionText,
            options: question.options,
            topic: question.topic,
            difficulty: question.difficulty,
            marks: question.marks
        }));

        const existingAttempt = await Attempt.findOne({
            assessment: assessmentId,
            student: req.user._id
        });

        if (existingAttempt) {
            if (existingAttempt.isSubmitted) {
                return res.status(400).json({
                    message: "You have already submitted this assessment"
                });
            }

            if (Date.now() >= existingAttempt.expiresAt.getTime()) {
                return res.status(400).json({
                    message: "Assessment time has expired"
                });
            }

            return res.json({
                message: "Resuming existing assessment",
                attemptId: existingAttempt._id,
                startedAt: existingAttempt.startedAt,
                expiresAt: existingAttempt.expiresAt,
                duration: assessment.duration,
                title: assessment.title,
                questions: safeQuestions,
                answers: existingAttempt.answers
            });
        }

        const totalMarks = assessment.questions.reduce(
            (total, question) => total + question.marks,
            0
        );

        const startedAt = new Date();

        const expiresAt = new Date(
            startedAt.getTime() + assessment.duration * 60 * 1000
        );

        const attempt = await Attempt.create({
            assessment: assessmentId,
            student: req.user._id,
            totalMarks,
            startedAt,
            expiresAt
        });

        res.status(201).json({
            message: "Assessment started successfully",
            attemptId: attempt._id,
            startedAt,
            expiresAt,
            duration: assessment.duration,
            title: assessment.title,
            questions: safeQuestions,
            answers: []
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Save Student Answers
export const saveAnswers = async (req, res) => {
    try {
        const { answers } = req.body;

        const attempt = await Attempt.findById(req.params.id);

        if (!attempt || attempt.student.toString() !== req.user._id.toString()) {
            return res.status(404).json({
                message: "Attempt not found"
            });
        }

        if (attempt.isSubmitted) {
            return res.status(400).json({
                message: "Assessment already submitted"
            });
        }

        if (Date.now() >= attempt.expiresAt.getTime()) {
            return res.status(400).json({
                message: "Assessment time has expired"
            });
        }

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                message: "Invalid answers format"
            });
        }

        const assessment = await Assessment.findById(attempt.assessment);

        const validQuestionIds = assessment.questions.map(
            question => question._id.toString()
        );

        for (const answer of answers) {
            if (
                !validQuestionIds.includes(String(answer.questionId)) ||
                typeof answer.selectedAnswer !== "string"
            ) {
                return res.status(400).json({
                    message: "Invalid answer submitted"
                });
            }

            const question = assessment.questions.id(answer.questionId);

            if (
                !question.options.includes(answer.selectedAnswer) &&
                answer.selectedAnswer !== ""
            ) {
                return res.status(400).json({
                    message: "Invalid option selected"
                });
            }
        }

        attempt.answers = answers;
        await attempt.save();

        res.json({
            message: "Answers saved successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Submit Assessment and Calculate Score
export const submitAttempt = async (req, res) => {
    try {
        const attempt = await Attempt.findById(req.params.id);

        if (!attempt || attempt.student.toString() !== req.user._id.toString()) {
            return res.status(404).json({
                message: "Attempt not found"
            });
        }

        if (attempt.isSubmitted) {
            return res.status(400).json({
                message: "Assessment already submitted"
            });
        }

        const assessment = await Assessment.findById(attempt.assessment);

        let score = 0;

        for (const question of assessment.questions) {
            const submittedAnswer = attempt.answers.find(
                answer =>
                    answer.questionId.toString() === question._id.toString()
            );

            if (submittedAnswer?.selectedAnswer === question.correctAnswer) {
                score += question.marks;
            }
        }

        attempt.score = score;
        attempt.isSubmitted = true;
        attempt.submittedAt = new Date();

        await attempt.save();

        const passed = score >= assessment.passingMarks;

        res.json({
            message: "Assessment submitted successfully",
            score,
            totalMarks: attempt.totalMarks,
            passingMarks: assessment.passingMarks,
            passed,
            submittedAt: attempt.submittedAt
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get Student Performance Analytics
export const getStudentAnalytics = async (req, res) => {
    try {
        const attempts = await Attempt.find({
            student: req.user._id,
            isSubmitted: true
        }).populate({
            path: "assessment",
            select: "title course questions passingMarks",
            populate: {
                path: "course",
                select: "title"
            }
        });

        let totalScore = 0;
        let totalMarks = 0;
        let passedCount = 0;

        const topicMap = new Map();
        const courseIds = new Set();

        for (const attempt of attempts) {
            const assessment = attempt.assessment;

            if (!assessment) continue;

            totalScore += attempt.score;
            totalMarks += attempt.totalMarks;

            if (attempt.score >= assessment.passingMarks) {
                passedCount++;
            }

            const course = assessment.course;

            if (course) {
                courseIds.add(course._id.toString());
            }

            for (const question of assessment.questions) {
                const topic = question.topic?.trim() || "General";
                const courseId = course?._id.toString() || "unknown";
                const key = `${courseId}-${topic.toLowerCase()}`;

                if (!topicMap.has(key)) {
                    topicMap.set(key, {
                        courseId,
                        courseName: course?.title || "Course",
                        topic,
                        earnedMarks: 0,
                        totalMarks: 0
                    });
                }

                const topicData = topicMap.get(key);

                topicData.totalMarks += question.marks;

                const submittedAnswer = attempt.answers.find(
                    answer =>
                        answer.questionId.toString() === question._id.toString()
                );

                if (
                    submittedAnswer?.selectedAnswer === question.correctAnswer
                ) {
                    topicData.earnedMarks += question.marks;
                }
            }
        }

        const courseMaterials = courseIds.size
            ? await Material.find({
                course: { $in: [...courseIds] }
            }).select("title description fileUrl fileType course")
            : [];

        const topics = Array.from(topicMap.values()).map(topic => {
            const percentage = topic.totalMarks > 0
                ? Math.round(
                    (topic.earnedMarks / topic.totalMarks) * 100
                )
                : 0;

            const materials = courseMaterials.filter(
                material =>
                    material.course.toString() === topic.courseId
            );

            const topicWords = topic.topic
                .toLowerCase()
                .split(/[\s,]+/)
                .filter(word => word.length > 2);

            const matchingMaterials = materials.filter(material => {
                const searchableText =
                    `${material.title} ${material.description || ""}`
                        .toLowerCase();

                return topicWords.some(word =>
                    searchableText.includes(word)
                );
            });

            const recommendedMaterials = matchingMaterials.length > 0
                ? matchingMaterials
                : materials;

            return {
                ...topic,
                percentage,
                isWeak: percentage < 50,
                recommendedMaterials: recommendedMaterials.map(material => ({
                    _id: material._id,
                    title: material.title,
                    description: material.description,
                    fileUrl: material.fileUrl,
                    fileType: material.fileType
                }))
            };
        });

        const weakTopics = topics.filter(topic => topic.isWeak);

        res.json({
            overall: {
                assessmentsAttempted: attempts.length,
                averageScore: totalMarks > 0
                    ? Math.round((totalScore / totalMarks) * 100)
                    : 0,
                totalScore,
                totalMarks,
                passRate: attempts.length > 0
                    ? Math.round((passedCount / attempts.length) * 100)
                    : 0,
                passedCount,
                failedCount: attempts.length - passedCount
            },
            topics,
            weakTopics
        });

    } catch (error) {
        console.error("Student analytics error:", error);

        res.status(500).json({
            message: "Unable to fetch student analytics"
        });
    }
};
