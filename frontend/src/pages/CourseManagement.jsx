
import { useEffect, useState } from "react";
import {
    BookOpen,
    Plus,
    ArrowLeft,
    UserRound,
    UserCog,
    Check,
    X
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const CourseManagement = () => {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [instructors, setInstructors] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [editingCourse, setEditingCourse] = useState(null);
    const [selectedInstructor, setSelectedInstructor] = useState("");
    const [savingInstructor, setSavingInstructor] = useState(false);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        subject: "",
        instructor: ""
    });

    const fetchData = async () => {
        try {
            const [courseResponse, userResponse] = await Promise.all([
                API.get("/courses"),
                API.get("/admin/users")
            ]);

            const courseData = courseResponse.data;
            setCourses(courseData.courses || courseData);

            setInstructors(
                userResponse.data.users.filter(
                    (user) => user.role === "instructor" && user.isActive
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load course information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            await API.post("/courses", formData);

            setMessage("Course created successfully!");

            setFormData({
                title: "",
                description: "",
                subject: "",
                instructor: ""
            });

            setShowForm(false);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create course."
            );
        }
    };

    const startEditingInstructor = (course) => {
        setEditingCourse(course._id);
        setSelectedInstructor(
            course.instructor?._id || course.instructor || ""
        );
        setError("");
        setMessage("");
    };

    const handleInstructorUpdate = async (courseId) => {
        if (!selectedInstructor) {
            setError("Please select an instructor.");
            return;
        }

        try {
            setSavingInstructor(true);
            setError("");
            setMessage("");

            const response = await API.patch(
                `/courses/${courseId}/instructor`,
                { instructor: selectedInstructor }
            );

            setCourses((previousCourses) =>
                previousCourses.map((course) =>
                    course._id === courseId
                        ? {
                            ...course,
                            instructor: response.data.course.instructor
                        }
                        : course
                )
            );

            setEditingCourse(null);
            setSelectedInstructor("");
            setMessage("Course instructor updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update course instructor."
            );
        } finally {
            setSavingInstructor(false);
        }
    };

    return (
        <div className="admin-main">
            <header className="admin-header">
                <div>
                    <h1>Course Management</h1>
                    <p>Create and manage learning courses.</p>
                </div>

                <button onClick={() => navigate("/admin")}>
                    <ArrowLeft size={16} /> Dashboard
                </button>
            </header>

            <section className="admin-section">
                <div className="course-management-header">
                    <div>
                        <h2>All Courses</h2>
                        <p className="section-subtitle">
                            Manage courses and their instructors.
                        </p>
                    </div>

                    <button onClick={() => setShowForm(!showForm)}>
                        <Plus size={17} />
                        {showForm ? "Cancel" : "Add Course"}
                    </button>
                </div>

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {showForm && (
                    <form className="course-form" onSubmit={handleSubmit}>
                        <label>Course Title</label>
                        <input
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter course title"
                            required
                        />

                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the course"
                            required
                        />

                        <label>Subject</label>
                        <input
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            placeholder="Enter subject"
                            required
                        />

                        <label>Assign Instructor</label>
                        <select
                            name="instructor"
                            value={formData.instructor}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select an instructor</option>

                            {instructors.map((instructor) => (
                                <option
                                    key={instructor._id}
                                    value={instructor._id}
                                >
                                    {instructor.fullName}
                                </option>
                            ))}
                        </select>

                        {instructors.length === 0 && (
                            <p>No active instructors available.</p>
                        )}

                        <button
                            type="submit"
                            disabled={instructors.length === 0}
                        >
                            Create Course
                        </button>
                    </form>
                )}

                {loading && <p>Loading courses...</p>}

                {!loading && courses.length === 0 && (
                    <p>No courses available yet.</p>
                )}

                {!loading && courses.length > 0 && (
                    <div className="managed-course-list">
                        {courses.map((course) => (
                            <div
                                className="managed-course-card"
                                key={course._id}
                            >
                                <div className="managed-course-icon">
                                    <BookOpen size={23} />
                                </div>

                                <div className="managed-course-info">
                                    <h3>{course.title}</h3>
                                    <p>{course.subject}</p>

                                    <span>
                                        {course.students?.length || 0} enrolled students
                                    </span>

                                    <div style={{
                                        marginTop: "12px",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "7px"
                                    }}>
                                        <UserRound size={16} />
                                        <span>
                                            {course.instructor?.fullName ||
                                                "Instructor not assigned"}
                                        </span>
                                    </div>

                                    {course.instructor?.email && (
                                        <p style={{ marginTop: "4px" }}>
                                            {course.instructor.email}
                                        </p>
                                    )}

                                    {editingCourse === course._id ? (
                                        <div style={{
                                            display: "flex",
                                            flexWrap: "wrap",
                                            gap: "10px",
                                            marginTop: "14px"
                                        }}>
                                            <select
                                                value={selectedInstructor}
                                                onChange={(e) =>
                                                    setSelectedInstructor(e.target.value)
                                                }
                                            >
                                                <option value="">
                                                    Select instructor
                                                </option>

                                                {instructors.map((instructor) => (
                                                    <option
                                                        key={instructor._id}
                                                        value={instructor._id}
                                                    >
                                                        {instructor.fullName}
                                                    </option>
                                                ))}
                                            </select>

                                            <button
                                                type="button"
                                                disabled={savingInstructor}
                                                onClick={() =>
                                                    handleInstructorUpdate(course._id)
                                                }
                                            >
                                                <Check size={16} />
                                                {savingInstructor ? "Saving..." : "Save"}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingCourse(null);
                                                    setSelectedInstructor("");
                                                }}
                                            >
                                                <X size={16} />
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            style={{ marginTop: "14px" }}
                                            onClick={() =>
                                                startEditingInstructor(course)
                                            }
                                        >
                                            <UserCog size={16} />
                                            Change Instructor
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default CourseManagement;
