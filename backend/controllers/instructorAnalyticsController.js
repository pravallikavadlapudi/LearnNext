
import Course from "../models/Course.js";
import Assessment from "../models/Assessment.js";
import Attempt from "../models/Attempt.js";

// Get Instructor Performance Analytics
export const getInstructorAnalytics = async (req, res) => {
    try {
        const courses = await Course.find({
            instructor: req.user._id
        }).select("title subject students");

        const courseIds = courses.map(course => course._id);

        const assessments = await Assessment.find({
            course: { $in: courseIds },
            isPublished: true
        }).populate("course", "title");

        const assessmentIds = assessments.map(
            assessment => assessment._id
        );

        const attempts = await Attempt.find({
            assessment: { $in: assessmentIds },
            isSubmitted: true
        }).populate("assessment");

        const totalStudents = new Set(
            courses.flatMap(course =>
                course.students.map(student => student.toString())
            )
        ).size;

        const expectedAttempts = courses.reduce((total, course) => {
            const courseAssessmentCount = assessments.filter(
                assessment =>
                    assessment.course?._id.toString() === course._id.toString()
            ).length;

            return total + course.students.length * courseAssessmentCount;
        }, 0);

        let totalPercentage = 0;
        let passedCount = 0;

        const topicMap = new Map();

        for (const attempt of attempts) {
            const assessment = attempt.assessment;

            if (!assessment) continue;

            const percentage = attempt.totalMarks > 0
                ? (attempt.score / attempt.totalMarks) * 100
                : 0;

            totalPercentage += percentage;

            if (attempt.score >= assessment.passingMarks) {
                passedCount++;
            }

            const course = assessment.course;

            for (const question of assessment.questions) {
                const topic = question.topic?.trim() || "General";
                const courseId = course.toString();
                const key = `${courseId}-${topic.toLowerCase()}`;

                if (!topicMap.has(key)) {
                    const courseDetails = courses.find(
                        item => item._id.toString() === courseId
                    );

                    topicMap.set(key, {
                        courseId,
                        courseName: courseDetails?.title || "Course",
                        topic,
                        earnedMarks: 0,
                        totalMarks: 0
                    });
                }

                const topicData = topicMap.get(key);
                topicData.totalMarks += question.marks;

                const answer = attempt.answers.find(
                    item =>
                        item.questionId.toString() === question._id.toString()
                );

                if (answer?.selectedAnswer === question.correctAnswer) {
                    topicData.earnedMarks += question.marks;
                }
            }
        }

        const topics = Array.from(topicMap.values()).map(topic => {
            const percentage = topic.totalMarks > 0
                ? Math.round(
                    (topic.earnedMarks / topic.totalMarks) * 100
                )
                : 0;

            return {
                ...topic,
                percentage,
                needsAttention: percentage < 50
            };
        });

        const averageScore = attempts.length > 0
            ? Math.round(totalPercentage / attempts.length)
            : 0;

        const passRate = attempts.length > 0
            ? Math.round((passedCount / attempts.length) * 100)
            : 0;

        res.json({
            overview: {
                totalCourses: courses.length,
                totalStudents,
                publishedAssessments: assessments.length,
                submittedAttempts: attempts.length,
                expectedAttempts,
                completionRate: expectedAttempts > 0
                    ? Math.round((attempts.length / expectedAttempts) * 100)
                    : 0,
                averageScore,
                passRate,
                passedCount,
                failedCount: attempts.length - passedCount
            },
            topics,
            topicsNeedingAttention: topics.filter(
                topic => topic.needsAttention
            )
        });

    } catch (error) {
        console.error("Instructor analytics error:", error);

        res.status(500).json({
            message: "Unable to fetch instructor analytics"
        });
    }
};
