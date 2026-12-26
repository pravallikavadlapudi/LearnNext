
import { useEffect, useState } from "react";
import {
    BookOpen,
    ClipboardList,
    Trophy,
    GraduationCap,
    LogOut,
    ChartNoAxesCombined,
    Target,
    AlertTriangle,
    FileText,
    TrendingUp,
    Search,
    Clock,
    CheckCircle,
    XCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const StudentDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [catalogueCourses, setCatalogueCourses] = useState([]);
    const [totalAssessments, setTotalAssessments] = useState(0);
    const [completedAssessments, setCompletedAssessments] = useState(0);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [error, setError] = useState("");
    const [analyticsError, setAnalyticsError] = useState("");
    const [requestingCourse, setRequestingCourse] = useState("");
    const [requestMessage, setRequestMessage] = useState("");
    const [requestError, setRequestError] = useState("");

    const fetchDashboard = async () => {
        try {
            const response = await API.get("/courses");
            const allCourses = response.data.courses || response.data;
            const currentUserId = String(user?.id || user?._id);

            const enrolledCourses = allCourses.filter((course) =>
                course.students?.some(
                    (student) =>
                        String(student._id || student) === currentUserId
                )
            );

            const availableCourses = allCourses.filter((course) =>
                !course.students?.some(
                    (student) =>
                        String(student._id || student) === currentUserId
                )
            );

            setCourses(enrolledCourses);
            setCatalogueCourses(availableCourses);

            const assessmentResponses = await Promise.all(
                enrolledCourses.map((course) =>
                    API.get(`/assessments/course/${course._id}`)
                )
            );

            let assessmentCount = 0;
            let completedCount = 0;

            assessmentResponses.forEach((assessmentResponse) => {
                const assessments =
                    assessmentResponse.data.assessments || [];

                assessmentCount += assessments.length;

                completedCount += assessments.filter(
                    (assessment) => assessment.status === "completed"
                ).length;
            });

            setTotalAssessments(assessmentCount);
            setCompletedAssessments(completedCount);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await API.get(
                    "/attempts/student/analytics"
                );
                setAnalytics(response.data);
            } catch (err) {
                setAnalyticsError(
                    err.response?.data?.message ||
                    "Unable to load performance analytics."
                );
            } finally {
                setAnalyticsLoading(false);
            }
        };

        if (user) {
            fetchDashboard();
            fetchAnalytics();
        }
    }, [user]);

    const handleEnrollmentRequest = async (courseId) => {
        try {
            setRequestingCourse(courseId);
            setRequestMessage("");
            setRequestError("");

            const response = await API.post(
                `/courses/${courseId}/enroll`
            );

            setRequestMessage(
                response.data.message ||
                "Your enrollment request has been submitted."
            );

            await fetchDashboard();
        } catch (err) {
            setRequestError(
                err.response?.data?.message ||
                "Unable to submit your enrollment request."
            );
        } finally {
            setRequestingCourse("");
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const getMaterialUrl = (fileUrl) => {
        const backendUrl =
            API.defaults.baseURL?.replace(/\/api\/?$/, "") ||
            "http://localhost:5000";

        return `${backendUrl}${fileUrl}`;
    };

    const formatPercentage = (percentage) => `${percentage}%`;

    const getEnrollmentStatus = (course) => {
        const currentUserId = String(user?.id || user?._id);

        return course.enrollmentRequests?.find(
            (request) =>
                String(request.student?._id || request.student) ===
                currentUserId
        )?.status;
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <h2 className="admin-brand">LearnNext</h2>

                <div className="sidebar-link active">
                    <GraduationCap size={19} />
                    Dashboard
                </div>

                <div
                    className="sidebar-link"
                    onClick={() =>
                        document.getElementById("course-catalogue")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    style={{ cursor: "pointer" }}
                >
                    <Search size={19} />
                    Browse Courses
                </div>

                <div
                    className="sidebar-link"
                    onClick={() =>
                        document.getElementById("my-courses")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    style={{ cursor: "pointer" }}
                >
                    <BookOpen size={19} />
                    My Courses
                </div>

                <div
                    className="sidebar-link"
                    onClick={() =>
                        document.getElementById("my-courses")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    style={{ cursor: "pointer" }}
                >
                    <ClipboardList size={19} />
                    Assessments
                </div>

                <div
                    className="sidebar-link"
                    onClick={() =>
                        document.getElementById("my-performance")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    style={{ cursor: "pointer" }}
                >
                    <ChartNoAxesCombined size={19} />
                    My Performance
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Student Dashboard</h1>
                        <p>Continue your learning journey.</p>
                    </div>

                    <div className="admin-profile">
                        <span>{user?.fullName}</span>
                        <button onClick={handleLogout}>
                            <LogOut size={15} /> Logout
                        </button>
                    </div>
                </header>

                <section className="welcome-banner">
                    <div>
                        <h2>Welcome back, {user?.fullName}!</h2>
                        <p>
                            Learn something new today and keep moving
                            towards your goals.
                        </p>
                    </div>
                    <GraduationCap size={55} />
                </section>

                <section className="admin-stats">
                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <BookOpen />
                        </div>
                        <p>Enrolled Courses</p>
                        <h2>{loading ? "..." : courses.length}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon blue">
                            <ClipboardList />
                        </div>
                        <p>Assessments</p>
                        <h2>{loading ? "..." : totalAssessments}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon orange">
                            <Trophy />
                        </div>
                        <p>Completed</p>
                        <h2>{loading ? "..." : completedAssessments}</h2>
                    </div>
                </section>

                {/* Course Catalogue */}
                <section
                    className="admin-section"
                    id="course-catalogue"
                    style={{ marginTop: "30px" }}
                >
                    <div style={{ marginBottom: "20px" }}>
                        <h2>
                            <Search
                                size={23}
                                style={{
                                    display: "inline",
                                    verticalAlign: "middle",
                                    marginRight: "9px"
                                }}
                            />
                            Explore Courses
                        </h2>
                        <p className="section-subtitle">
                            Discover courses offered by your instructors
                            and request access to start learning.
                        </p>
                    </div>

                    {requestMessage && (
                        <div
                            style={{
                                padding: "13px 16px",
                                borderRadius: "9px",
                                background: "#E7F3EF",
                                color: "#176B68",
                                marginBottom: "16px"
                            }}
                        >
                            <CheckCircle
                                size={17}
                                style={{
                                    display: "inline",
                                    verticalAlign: "middle",
                                    marginRight: "7px"
                                }}
                            />
                            {requestMessage}
                        </div>
                    )}

                    {requestError && (
                        <p className="error-message">{requestError}</p>
                    )}

                    {loading && <p>Loading available courses...</p>}

                    {!loading && !error && catalogueCourses.length === 0 && (
                        <div className="stat-card">
                            <h3>You're all caught up!</h3>
                            <p>
                                There are no additional courses available
                                right now. Check back when instructors add
                                new courses.
                            </p>
                        </div>
                    )}

                    {!loading && !error && catalogueCourses.length > 0 && (
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "repeat(auto-fit, minmax(260px, 1fr))",
                                gap: "18px"
                            }}
                        >
                            {catalogueCourses.map((course) => {
                                const status = getEnrollmentStatus(course);

                                return (
                                    <div
                                        className="stat-card"
                                        key={course._id}
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "12px"
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "12px"
                                            }}
                                        >
                                            <div className="managed-course-icon">
                                                <BookOpen size={23} />
                                            </div>
                                            <div>
                                                <h3 style={{ margin: 0 }}>
                                                    {course.title}
                                                </h3>
                                                <p
                                                    style={{
                                                        color: "#176B68",
                                                        margin: "5px 0 0",
                                                        fontSize: "13px",
                                                        fontWeight: "600"
                                                    }}
                                                >
                                                    {course.subject}
                                                </p>
                                            </div>
                                        </div>

                                        <p
                                            style={{
                                                color: "#666",
                                                fontSize: "14px",
                                                lineHeight: "1.6",
                                                flex: 1
                                            }}
                                        >
                                            {course.description}
                                        </p>

                                        <p
                                            style={{
                                                fontSize: "13px",
                                                color: "#777",
                                                margin: 0
                                            }}
                                        >
                                            Instructor:{" "}
                                            <strong>
                                                {course.instructor?.fullName ||
                                                    "LearnNext Instructor"}
                                            </strong>
                                        </p>

                                        {status === "pending" ? (
                                            <button
                                                disabled
                                                style={{
                                                    width: "100%",
                                                    padding: "11px",
                                                    border: "none",
                                                    borderRadius: "8px",
                                                    background: "#F4E9D8",
                                                    color: "#956B35",
                                                    fontWeight: "600",
                                                    cursor: "not-allowed"
                                                }}
                                            >
                                                <Clock
                                                    size={16}
                                                    style={{
                                                        display: "inline",
                                                        verticalAlign: "middle",
                                                        marginRight: "6px"
                                                    }}
                                                />
                                                Request Pending
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() =>
                                                    handleEnrollmentRequest(course._id)
                                                }
                                                disabled={
                                                    requestingCourse === course._id
                                                }
                                                style={{
                                                    width: "100%",
                                                    padding: "11px",
                                                    border: "none",
                                                    borderRadius: "8px",
                                                    background: "#176B68",
                                                    color: "white",
                                                    fontWeight: "600",
                                                    cursor: "pointer",
                                                    opacity:
                                                        requestingCourse === course._id
                                                            ? 0.6
                                                            : 1
                                                }}
                                            >
                                                {requestingCourse === course._id
                                                    ? "Submitting..."
                                                    : status === "rejected"
                                                        ? "Request Again"
                                                        : "Request Enrollment"}
                                            </button>
                                        )}

                                        {status === "rejected" && (
                                            <p
                                                style={{
                                                    color: "#B65C45",
                                                    fontSize: "12px",
                                                    margin: 0
                                                }}
                                            >
                                                <XCircle
                                                    size={14}
                                                    style={{
                                                        display: "inline",
                                                        verticalAlign: "middle",
                                                        marginRight: "5px"
                                                    }}
                                                />
                                                Your previous request was declined.
                                                You may request again.
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Student Performance Analytics */}
                <section
                    className="admin-section"
                    id="my-performance"
                    style={{ marginTop: "30px" }}
                >
                    <div style={{ marginBottom: "22px" }}>
                        <h2>
                            <ChartNoAxesCombined
                                size={23}
                                style={{
                                    display: "inline",
                                    verticalAlign: "middle",
                                    marginRight: "9px"
                                }}
                            />
                            My Performance
                        </h2>
                        <p className="section-subtitle">
                            Track your progress and discover areas where
                            you can improve.
                        </p>
                    </div>

                    {analyticsLoading && (
                        <p>Loading your performance analytics...</p>
                    )}

                    {analyticsError && !analyticsLoading && (
                        <p className="error-message">{analyticsError}</p>
                    )}

                    {!analyticsLoading && !analyticsError && analytics && (
                        <>
                            <div className="admin-stats">
                                <div className="stat-card">
                                    <div className="stat-icon blue">
                                        <Target />
                                    </div>
                                    <p>Average Score</p>
                                    <h2>
                                        {formatPercentage(
                                            analytics.overall.averageScore
                                        )}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon orange">
                                        <Trophy />
                                    </div>
                                    <p>Pass Rate</p>
                                    <h2>
                                        {formatPercentage(
                                            analytics.overall.passRate
                                        )}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon purple">
                                        <ClipboardList />
                                    </div>
                                    <p>Assessments Attempted</p>
                                    <h2>
                                        {analytics.overall.assessmentsAttempted}
                                    </h2>
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fit, minmax(180px, 1fr))",
                                    gap: "16px",
                                    marginTop: "18px",
                                    marginBottom: "28px"
                                }}
                            >
                                <div className="stat-card">
                                    <p>Passed Assessments</p>
                                    <h2 style={{ color: "#176B68" }}>
                                        {analytics.overall.passedCount}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <p>Failed Assessments</p>
                                    <h2 style={{ color: "#B65C45" }}>
                                        {analytics.overall.failedCount}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <p>Total Marks Earned</p>
                                    <h2>
                                        {analytics.overall.totalScore}
                                        {" / "}
                                        {analytics.overall.totalMarks}
                                    </h2>
                                </div>
                            </div>

                            <div style={{ marginBottom: "30px" }}>
                                <h3 style={{ marginBottom: "16px" }}>
                                    Topic-wise Performance
                                </h3>

                                {analytics.topics.length === 0 ? (
                                    <div className="stat-card">
                                        <p>
                                            Complete your first assessment
                                            to see your topic-wise performance.
                                        </p>
                                    </div>
                                ) : (
                                    <div
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns:
                                                "repeat(auto-fit, minmax(260px, 1fr))",
                                            gap: "16px"
                                        }}
                                    >
                                        {analytics.topics.map((topic, index) => (
                                            <div
                                                className="stat-card"
                                                key={`${topic.courseId}-${topic.topic}-${index}`}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "center",
                                                        gap: "10px"
                                                    }}
                                                >
                                                    <h3
                                                        style={{
                                                            fontSize: "16px",
                                                            margin: 0
                                                        }}
                                                    >
                                                        {topic.topic}
                                                    </h3>

                                                    <span
                                                        style={{
                                                            fontWeight: "700",
                                                            color: topic.isWeak
                                                                ? "#B65C45"
                                                                : "#176B68"
                                                        }}
                                                    >
                                                        {topic.percentage}%
                                                    </span>
                                                </div>

                                                <p
                                                    style={{
                                                        fontSize: "13px",
                                                        color: "#777",
                                                        margin: "9px 0"
                                                    }}
                                                >
                                                    {topic.courseName}
                                                </p>

                                                <div
                                                    style={{
                                                        height: "9px",
                                                        background: "#E8E8E4",
                                                        borderRadius: "20px",
                                                        overflow: "hidden"
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            height: "100%",
                                                            width: `${topic.percentage}%`,
                                                            background: topic.isWeak
                                                                ? "#C47B55"
                                                                : "#176B68",
                                                            borderRadius: "20px"
                                                        }}
                                                    />
                                                </div>

                                                <p
                                                    style={{
                                                        fontSize: "12px",
                                                        color: "#777",
                                                        marginTop: "10px"
                                                    }}
                                                >
                                                    {topic.earnedMarks} out of{" "}
                                                    {topic.totalMarks} marks
                                                </p>

                                                {topic.isWeak && (
                                                    <p
                                                        style={{
                                                            color: "#B65C45",
                                                            fontSize: "13px",
                                                            marginTop: "8px",
                                                            fontWeight: "600"
                                                        }}
                                                    >
                                                        <AlertTriangle
                                                            size={14}
                                                            style={{
                                                                display: "inline",
                                                                verticalAlign: "middle",
                                                                marginRight: "5px"
                                                            }}
                                                        />
                                                        Needs improvement
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <h3 style={{ marginBottom: "16px" }}>
                                    <TrendingUp
                                        size={20}
                                        style={{
                                            display: "inline",
                                            verticalAlign: "middle",
                                            marginRight: "8px"
                                        }}
                                    />
                                    Personalized Study Recommendations
                                </h3>

                                {analytics.weakTopics.length === 0 &&
                                    analytics.topics.length > 0 && (
                                        <div className="stat-card">
                                            <h3 style={{ color: "#176B68" }}>
                                                Great work!
                                            </h3>
                                            <p>
                                                You are scoring at least 50%
                                                in all assessed topics. Keep
                                                practising to improve further.
                                            </p>
                                        </div>
                                    )}

                                {analytics.weakTopics.map((topic, index) => (
                                    <div
                                        className="stat-card"
                                        key={`${topic.courseId}-${topic.topic}-${index}`}
                                        style={{ marginBottom: "16px" }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "9px",
                                                marginBottom: "8px"
                                            }}
                                        >
                                            <AlertTriangle
                                                color="#B65C45"
                                                size={20}
                                            />
                                            <h3 style={{ margin: 0 }}>
                                                Improve: {topic.topic}
                                            </h3>
                                        </div>

                                        <p
                                            style={{
                                                color: "#777",
                                                fontSize: "13px"
                                            }}
                                        >
                                            Your current score is{" "}
                                            {topic.percentage}% in{" "}
                                            {topic.courseName}.
                                        </p>

                                        <h4 style={{ margin: "16px 0 10px" }}>
                                            Recommended Study Materials
                                        </h4>

                                        {topic.recommendedMaterials.length === 0 ? (
                                            <p>
                                                No study materials have been
                                                uploaded for this course yet.
                                            </p>
                                        ) : (
                                            <div
                                                style={{
                                                    display: "grid",
                                                    gap: "10px"
                                                }}
                                            >
                                                {topic.recommendedMaterials.map(
                                                    material => (
                                                        <a
                                                            key={material._id}
                                                            href={getMaterialUrl(
                                                                material.fileUrl
                                                            )}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "10px",
                                                                padding: "12px",
                                                                borderRadius: "9px",
                                                                background: "#F4F2ED",
                                                                color: "#176B68",
                                                                textDecoration: "none",
                                                                fontWeight: "600"
                                                            }}
                                                        >
                                                            <FileText size={19} />
                                                            <span>
                                                                {material.title}
                                                                <small
                                                                    style={{
                                                                        display: "block",
                                                                        color: "#777",
                                                                        fontWeight: "400"
                                                                    }}
                                                                >
                                                                    {material.fileType}
                                                                </small>
                                                            </span>
                                                        </a>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>

                {/* Enrolled Courses */}
                <section className="admin-section" id="my-courses">
                    <h2>My Learning Courses</h2>
                    <p className="section-subtitle">
                        Courses approved by your instructors.
                    </p>

                    {loading && <p>Loading your courses...</p>}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && courses.length === 0 && (
                        <div className="stat-card">
                            <p>
                                You haven't enrolled in any courses yet.
                                Explore the course catalogue above and
                                request enrollment to get started.
                            </p>
                        </div>
                    )}

                    {!loading && courses.length > 0 && (
                        <div className="managed-course-list">
                            {courses.map((course) => (
                                <div
                                    className="managed-course-card"
                                    key={course._id}
                                    onClick={() =>
                                        navigate(`/student/courses/${course._id}`)
                                    }
                                    style={{ cursor: "pointer" }}
                                >
                                    <div className="managed-course-icon">
                                        <BookOpen size={23} />
                                    </div>

                                    <div className="managed-course-info">
                                        <h3>{course.title}</h3>
                                        <p>{course.subject}</p>
                                        <span>
                                            Instructor:{" "}
                                            {course.instructor?.fullName ||
                                                "LearnNext Instructor"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default StudentDashboard;
