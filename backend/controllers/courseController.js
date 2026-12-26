
import Course from "../models/Course.js";
import User from "../models/User.js";

// Create Course
export const createCourse = async (req, res) => {
    try {
        const { title, description, subject, instructor } = req.body;

        if (!title || !description || !subject || !instructor) {
            return res.status(400).json({
                message: "Please provide all course details"
            });
        }

        const instructorUser = await User.findOne({
            _id: instructor,
            role: "instructor",
            isActive: true
        });

        if (!instructorUser) {
            return res.status(400).json({
                message: "Please select a valid active instructor"
            });
        }

        const newCourse = await Course.create({
            title,
            description,
            subject,
            instructor
        });

        res.status(201).json({
            message: "Course created successfully",
            course: newCourse
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Courses
export const getCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isActive: true })
            .populate("instructor", "fullName email")
            .populate("students", "fullName email");

        res.json({
            count: courses.length,
            courses
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Single Course
export const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate("instructor", "fullName email")
            .populate("students", "fullName email");

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json(course);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin Changes Course Instructor
export const updateCourseInstructor = async (req, res) => {
    try {
        const { instructor } = req.body;

        if (!instructor) {
            return res.status(400).json({
                message: "Please select an instructor"
            });
        }

        const instructorUser = await User.findOne({
            _id: instructor,
            role: "instructor",
            isActive: true
        });

        if (!instructorUser) {
            return res.status(400).json({
                message: "Please select a valid active instructor"
            });
        }

        const course = await Course.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        course.instructor = instructorUser._id;
        await course.save();

        await course.populate("instructor", "fullName email");

        res.json({
            message: "Course instructor updated successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Student Requests Enrollment
export const enrollStudent = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course || !course.isActive) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const studentId = req.user._id;

        const alreadyEnrolled = course.students.some(
            student => student.toString() === studentId.toString()
        );

        if (alreadyEnrolled) {
            return res.status(400).json({
                message: "You are already enrolled in this course"
            });
        }

        const existingRequest = course.enrollmentRequests.find(
            request => request.student.toString() === studentId.toString()
        );

        if (existingRequest?.status === "pending") {
            return res.status(400).json({
                message: "Your enrollment request is already pending"
            });
        }

        if (existingRequest?.status === "approved") {
            return res.status(400).json({
                message: "Your enrollment request has already been approved"
            });
        }

        if (existingRequest) {
            existingRequest.status = "pending";
            existingRequest.requestedAt = new Date();
            existingRequest.reviewedAt = null;
        } else {
            course.enrollmentRequests.push({
                student: studentId,
                status: "pending"
            });
        }

        await course.save();

        res.status(201).json({
            message: "Enrollment request sent successfully. Waiting for instructor approval.",
            status: "pending"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Instructor Views Enrollment Requests
export const getEnrollmentRequests = async (req, res) => {
    try {
        const courses = await Course.find({
            instructor: req.user._id,
            isActive: true,
            "enrollmentRequests.status": "pending"
        })
            .populate("enrollmentRequests.student", "fullName email")
            .select("title subject enrollmentRequests");

        const requests = courses.flatMap(course =>
            course.enrollmentRequests
                .filter(request => request.status === "pending")
                .map(request => ({
                    requestId: request._id,
                    courseId: course._id,
                    courseTitle: course.title,
                    subject: course.subject,
                    student: request.student,
                    requestedAt: request.requestedAt
                }))
        );

        res.json({
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Instructor Approves or Rejects Enrollment
export const reviewEnrollmentRequest = async (req, res) => {
    try {
        const { status } = req.body;
        const { id, requestId } = req.params;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be approved or rejected"
            });
        }

        const course = await Course.findOne({
            _id: id,
            instructor: req.user._id,
            isActive: true
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found or access denied"
            });
        }

        const request = course.enrollmentRequests.id(requestId);

        if (!request) {
            return res.status(404).json({
                message: "Enrollment request not found"
            });
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                message: "This request has already been reviewed"
            });
        }

        request.status = status;
        request.reviewedAt = new Date();

        if (status === "approved") {
            const alreadyEnrolled = course.students.some(
                student => student.toString() === request.student.toString()
            );

            if (!alreadyEnrolled) {
                course.students.push(request.student);
            }
        }

        await course.save();

        res.json({
            message: status === "approved"
                ? "Student enrollment approved successfully"
                : "Enrollment request rejected successfully",
            status
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
