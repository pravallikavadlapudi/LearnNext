
import { useEffect, useState } from "react";
import {
    Users,
    GraduationCap,
    BookOpen,
    LayoutDashboard,
    ClipboardList,
    CheckCircle,
    XCircle,
    Clock,
    BarChart3
} from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);

    const [users, setUsers] = useState({
        totalStudents: 0,
        totalInstructors: 0,
        totalAdmins: 0
    });

    const [results, setResults] = useState({
        totalAssessments: 0,
        totalAttempts: 0,
        completedAttempts: 0,
        inProgressAttempts: 0,
        passedAttempts: 0,
        failedAttempts: 0,
        assessments: []
    });

    const [loading, setLoading] = useState(true);
    const [resultsLoading, setResultsLoading] = useState(true);
    const [error, setError] = useState("");
    const [resultsError, setResultsError] = useState("");

    // Fetch Courses
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await API.get("/courses");
                const data = response.data;
                setCourses(data.courses || data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load courses."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    // Fetch User Statistics
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await API.get("/admin/users");
                setUsers(response.data);
            } catch (err) {
                console.error("Unable to load user statistics:", err);
            }
        };

        fetchUsers();
    }, []);

    // Fetch Assessment Results
    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await API.get(
                    "/admin/assessment-results"
                );

                setResults(response.data);
            } catch (err) {
                setResultsError(
                    err.response?.data?.message ||
                    "Unable to load assessment results."
                );
            } finally {
                setResultsLoading(false);
            }
        };

        fetchResults();
    }, []);

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">
                <h2 className="admin-brand">LearnNext</h2>

                <div className="sidebar-link active">
                    <LayoutDashboard size={19} />
                    Dashboard
                </div>

                <div
                    className="sidebar-link"
                    onClick={() => navigate("/admin/users")}
                >
                    <Users size={19} />
                    Users
                </div>

                <div
                    className="sidebar-link"
                    onClick={() => navigate("/admin/courses")}
                >
                    <BookOpen size={19} />
                    Courses
                </div>

                <div
                    className="sidebar-link"
                    onClick={() => navigate("/admin/results")}
                >
                    <BarChart3 size={19} />
                    Assessment Results
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">

                {/* Header */}
                <header className="admin-header">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Manage your learning platform.</p>
                    </div>

                    <div className="admin-profile">
                        <span>
                            {user?.fullName || "Administrator"}
                        </span>
                        <button onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </header>

                {/* Welcome Banner */}
                <section className="welcome-banner">
                    <div>
                        <h2>
                            Welcome back, {user?.fullName}!
                        </h2>
                        <p>
                            Here's an overview of your LearnNext platform.
                        </p>
                    </div>

                    <GraduationCap size={55} />
                </section>

                {/* User and Course Statistics */}
                <section className="admin-stats">

                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <BookOpen />
                        </div>
                        <p>Total Courses</p>
                        <h2>{loading ? "..." : courses.length}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon blue">
                            <Users />
                        </div>
                        <p>Students</p>
                        <h2>{users.totalStudents}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon orange">
                            <GraduationCap />
                        </div>
                        <p>Instructors</p>
                        <h2>{users.totalInstructors}</h2>
                    </div>

                </section>

                {/* Assessment Statistics */}
                <section className="admin-section">
                    <h2>Assessment Analytics</h2>

                    <p className="section-subtitle">
                        Monitor assessments and student performance
                        across all courses.
                    </p>

                    {resultsLoading && (
                        <p>Loading assessment statistics...</p>
                    )}

                    {resultsError && (
                        <p className="error-message">
                            {resultsError}
                        </p>
                    )}

                    {!resultsLoading && !resultsError && (
                        <section className="admin-stats">

                            <div className="stat-card">
                                <div className="stat-icon purple">
                                    <ClipboardList />
                                </div>
                                <p>Total Assessments</p>
                                <h2>{results.totalAssessments}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon blue">
                                    <Users />
                                </div>
                                <p>Total Attempts</p>
                                <h2>{results.totalAttempts}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon orange">
                                    <Clock />
                                </div>
                                <p>In Progress</p>
                                <h2>{results.inProgressAttempts}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon green">
                                    <CheckCircle />
                                </div>
                                <p>Passed</p>
                                <h2>{results.passedAttempts}</h2>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon red">
                                    <XCircle />
                                </div>
                                <p>Failed</p>
                                <h2>{results.failedAttempts}</h2>
                            </div>

                        </section>
                    )}
                </section>

                {/* Assessment Results */}
                {!resultsLoading && !resultsError && (
                    <section className="admin-section">
                        <h2>Assessment Results</h2>

                        <p className="section-subtitle">
                            View assessments, instructors and student
                            attempts.
                        </p>

                        {results.assessments.length === 0 && (
                            <p>No assessments available yet.</p>
                        )}

                        {results.assessments.map((assessment) => (
                            <div
                                className="course-row"
                                key={assessment._id}
                            >
                                <div>
                                    <h3>{assessment.title}</h3>

                                    <p>
                                        Course:{" "}
                                        {assessment.course?.title ||
                                            "Course unavailable"}
                                    </p>

                                    <p>
                                        Instructor:{" "}
                                        {assessment.instructor?.fullName ||
                                            "Not available"}
                                    </p>

                                    <span>
                                        {assessment.totalQuestions} Questions
                                        {" | "}
                                        {assessment.duration} Minutes
                                        {" | "}
                                        {assessment.totalAttempts} Attempts
                                    </span>

                                    <p>
                                        Completed:{" "}
                                        {assessment.completedAttempts}
                                    </p>

                                    <p>
                                        Passing Marks:{" "}
                                        {assessment.passingMarks}
                                    </p>

                                    <span>
                                        {assessment.isPublished
                                            ? "Published"
                                            : "Not Published"}
                                    </span>

                                    {assessment.attempts.length > 0 && (
                                        <div className="admin-attempt-list">
                                            <h4>Student Attempts</h4>

                                            {assessment.attempts.map(
                                                (attempt) => (
                                                    <div
                                                        className="attempt-result-row"
                                                        key={attempt.attemptId}
                                                    >
                                                        <div>
                                                            <strong>
                                                                {attempt.student?.fullName ||
                                                                    "Unknown Student"}
                                                            </strong>

                                                            <p>
                                                                {attempt.student?.email ||
                                                                    ""}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            {attempt.status ===
                                                            "submitted" ? (
                                                                <>
                                                                    <strong>
                                                                        {attempt.score}/
                                                                        {attempt.totalMarks}
                                                                    </strong>

                                                                    <span
                                                                        className={
                                                                            attempt.passed
                                                                                ? "result-passed"
                                                                                : "result-failed"
                                                                        }
                                                                    >
                                                                        {attempt.passed
                                                                            ? "Passed"
                                                                            : "Failed"}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <span>
                                                                    In Progress
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </section>
                )}

                {/* Course Management */}
                <section className="admin-section">
                    <h2>Course Management</h2>

                    <p className="section-subtitle">
                        View the courses available on your platform.
                    </p>

                    {loading && <p>Loading courses...</p>}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && courses.length === 0 && (
                        <p>No courses available yet.</p>
                    )}

                    {!loading && courses.length > 0 && (
                        <div className="course-list">
                            {courses.map((course) => (
                                <div
                                    className="course-row"
                                    key={course._id}
                                >
                                    <div>
                                        <h3>{course.title}</h3>
                                        <p>{course.subject}</p>
                                    </div>

                                    <span>
                                        {course.students?.length || 0}
                                        {" "}Students
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
};

export default AdminDashboard;
