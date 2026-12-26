
import { useEffect, useState } from "react";
import {
    BookOpen,
    Users,
    ClipboardList,
    GraduationCap,
    LogOut,
    ChartNoAxesCombined,
    Target,
    Trophy,
    AlertTriangle,
    Bell,
    CheckCircle,
    XCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const InstructorDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [totalAssessments, setTotalAssessments] = useState(0);
    const [analytics, setAnalytics] = useState(null);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [requestsLoading, setRequestsLoading] = useState(true);
    const [reviewingRequest, setReviewingRequest] = useState("");
    const [error, setError] = useState("");
    const [analyticsError, setAnalyticsError] = useState("");
    const [requestError, setRequestError] = useState("");
    const [requestMessage, setRequestMessage] = useState("");

    const fetchRequests = async () => {
        try {
            setRequestsLoading(true);
            const response = await API.get(
                "/courses/instructor/enrollment-requests"
            );
            setRequests(response.data.requests || []);
            setRequestError("");
        } catch (err) {
            setRequestError(
                err.response?.data?.message ||
                "Unable to load enrollment requests."
            );
        } finally {
            setRequestsLoading(false);
        }
    };

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await API.get("/courses");
                const allCourses = response.data.courses || response.data;

                const instructorId = user?._id || user?.id;

                const myCourses = allCourses.filter(
                    (course) =>
                        String(course.instructor?._id || course.instructor) ===
                        String(instructorId)
                );

                setCourses(myCourses);

                const assessmentResponses = await Promise.all(
                    myCourses.map((course) =>
                        API.get(`/assessments/course/${course._id}`)
                    )
                );

                const assessmentCount = assessmentResponses.reduce(
                    (total, result) =>
                        total + (result.data.assessments || []).length,
                    0
                );

                setTotalAssessments(assessmentCount);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        const fetchAnalytics = async () => {
            try {
                const response = await API.get("/instructor/analytics");
                setAnalytics(response.data);
            } catch (err) {
                setAnalyticsError(
                    err.response?.data?.message ||
                    "Unable to load instructor analytics."
                );
            } finally {
                setAnalyticsLoading(false);
            }
        };

        if (user) {
            fetchDashboard();
            fetchAnalytics();
            fetchRequests();
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Approve or reject an enrollment request
    const reviewRequest = async (request, status) => {
        const action = status === "approved" ? "accept" : "reject";

        try {
            setReviewingRequest(request.requestId);
            setRequestMessage("");
            setRequestError("");

            const response = await API.put(
                `/courses/${request.courseId}/enrollment-requests/${request.requestId}`,
                { status }
            );

            setRequestMessage(response.data.message);

            await fetchRequests();

            // Refresh course enrollment counts after approval
            if (status === "approved") {
                const courseResponse = await API.get("/courses");
                const allCourses =
                    courseResponse.data.courses || courseResponse.data;

                const instructorId = user?._id || user?.id;

                setCourses(
                    allCourses.filter(
                        course =>
                            String(course.instructor?._id || course.instructor) ===
                            String(instructorId)
                    )
                );
            }
        } catch (err) {
            setRequestError(
                err.response?.data?.message ||
                `Unable to ${action} enrollment request.`
            );
        } finally {
            setReviewingRequest("");
        }
    };

    // Download Instructor Performance Report
    const downloadReport = () => {
        if (!analytics) return;

        const {
            overview,
            topics,
            topicsNeedingAttention
        } = analytics;

        const rows = [
            ["LearnNext - Instructor Performance Report"],
            ["Instructor", user?.fullName || "Instructor"],
            ["Generated On", new Date().toLocaleDateString()],
            [],
            ["Overall Performance"],
            ["Metric", "Value"],
            ["Total Courses", overview.totalCourses],
            ["Total Students", overview.totalStudents],
            ["Published Assessments", overview.publishedAssessments],
            ["Submitted Attempts", overview.submittedAttempts],
            ["Expected Attempts", overview.expectedAttempts],
            ["Assessment Completion", `${overview.completionRate}%`],
            ["Average Student Score", `${overview.averageScore}%`],
            ["Pass Rate", `${overview.passRate}%`],
            ["Passed Attempts", overview.passedCount],
            ["Failed Attempts", overview.failedCount],
            [],
            ["Topic-wise Performance"],
            ["Course", "Topic", "Earned Marks", "Total Marks", "Performance"],
            ...topics.map((topic) => [
                topic.courseName,
                topic.topic,
                topic.earnedMarks,
                topic.totalMarks,
                `${topic.percentage}%`
            ]),
            [],
            ["Topics Needing Attention"],
            ["Course", "Topic", "Performance"],
            ...topicsNeedingAttention.map((topic) => [
                topic.courseName,
                topic.topic,
                `${topic.percentage}%`
            ])
        ];

        const csvContent = rows
            .map((row) =>
                row.map((value) => {
                    const safeValue = String(value ?? "").replace(/"/g, '""');
                    return `"${safeValue}"`;
                }).join(",")
            )
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `LearnNext_Instructor_Report_${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const totalStudents = courses.reduce(
        (total, course) => total + (course.students?.length || 0),
        0
    );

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
                        document.getElementById("enrollment-requests")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    style={{ cursor: "pointer" }}
                >
                    <Bell size={19} />
                    Enrollment Requests
                    {requests.length > 0 && (
                        <span
                            style={{
                                marginLeft: "auto",
                                background: "#C47B55",
                                color: "#fff",
                                borderRadius: "20px",
                                padding: "2px 8px",
                                fontSize: "12px"
                            }}
                        >
                            {requests.length}
                        </span>
                    )}
                </div>

                <div
                    className="sidebar-link"
                    onClick={() =>
                        document.getElementById("instructor-analytics")?.scrollIntoView({
                            behavior: "smooth"
                        })
                    }
                    style={{ cursor: "pointer" }}
                >
                    <ChartNoAxesCombined size={19} />
                    Performance Analytics
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Instructor Dashboard</h1>
                        <p>Manage your courses and student learning.</p>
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
                        <p>Let's make learning more effective today.</p>
                    </div>
                    <GraduationCap size={55} />
                </section>

                <section className="admin-stats">
                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <BookOpen />
                        </div>
                        <p>My Courses</p>
                        <h2>{loading ? "..." : courses.length}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon blue">
                            <Users />
                        </div>
                        <p>Total Students</p>
                        <h2>{loading ? "..." : totalStudents}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon orange">
                            <ClipboardList />
                        </div>
                        <p>Assessments</p>
                        <h2>{loading ? "..." : totalAssessments}</h2>
                    </div>
                </section>

                {/* Enrollment Requests */}
                <section
                    className="admin-section"
                    id="enrollment-requests"
                    style={{ marginTop: "30px" }}
                >
                    <h2>
                        <Bell
                            size={23}
                            style={{
                                display: "inline",
                                verticalAlign: "middle",
                                marginRight: "9px"
                            }}
                        />
                        Enrollment Requests
                    </h2>

                    <p className="section-subtitle">
                        Review students who want to join your courses.
                    </p>

                    <div style={{ margin: "18px 0" }}>
                        <strong>
                            {requests.length} Pending Request
                            {requests.length !== 1 ? "s" : ""}
                        </strong>
                    </div>

                    {requestMessage && (
                        <p style={{ color: "#176B68", marginBottom: "15px" }}>
                            <CheckCircle
                                size={17}
                                style={{
                                    display: "inline",
                                    verticalAlign: "middle",
                                    marginRight: "6px"
                                }}
                            />
                            {requestMessage}
                        </p>
                    )}

                    {requestError && (
                        <p className="error-message">{requestError}</p>
                    )}

                    {requestsLoading ? (
                        <p>Loading enrollment requests...</p>
                    ) : requests.length === 0 ? (
                        <div className="stat-card">
                            <p>No pending enrollment requests at the moment.</p>
                            <p style={{ color: "#777", fontSize: "13px" }}>
                                New student requests will appear here.
                            </p>
                        </div>
                    ) : (
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                                gap: "16px"
                            }}
                        >
                            {requests.map(request => (
                                <div
                                    className="stat-card"
                                    key={request.requestId}
                                    style={{ padding: "20px" }}
                                >
                                    <h3 style={{ marginBottom: "8px" }}>
                                        {request.student?.fullName || "Unknown Student"}
                                    </h3>

                                    <p style={{ color: "#777", fontSize: "13px" }}>
                                        {request.student?.email || "No email"}
                                    </p>

                                    <div
                                        style={{
                                            background: "#F1F3EF",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            margin: "14px 0"
                                        }}
                                    >
                                        <strong>{request.courseTitle}</strong>
                                        <p style={{ fontSize: "13px", color: "#777" }}>
                                            {request.subject}
                                        </p>
                                    </div>

                                    <p style={{ fontSize: "12px", color: "#777" }}>
                                        Requested:{" "}
                                        {request.requestedAt
                                            ? new Date(request.requestedAt).toLocaleDateString()
                                            : "Recently"}
                                    </p>

                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "10px",
                                            marginTop: "16px"
                                        }}
                                    >
                                        <button
                                            onClick={() =>
                                                reviewRequest(request, "approved")
                                            }
                                            disabled={reviewingRequest !== ""}
                                            style={{
                                                flex: 1,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "6px",
                                                padding: "10px",
                                                background: "#176B68",
                                                color: "#fff",
                                                border: "none",
                                                borderRadius: "7px",
                                                cursor: "pointer",
                                                opacity: reviewingRequest ? 0.6 : 1
                                            }}
                                        >
                                            <CheckCircle size={16} />
                                            {reviewingRequest === request.requestId
                                                ? "Please wait..."
                                                : "Accept"}
                                        </button>

                                        <button
                                            onClick={() =>
                                                reviewRequest(request, "rejected")
                                            }
                                            disabled={reviewingRequest !== ""}
                                            style={{
                                                flex: 1,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "6px",
                                                padding: "10px",
                                                background: "#B65C45",
                                                color: "#fff",
                                                border: "none",
                                                borderRadius: "7px",
                                                cursor: "pointer",
                                                opacity: reviewingRequest ? 0.6 : 1
                                            }}
                                        >
                                            <XCircle size={16} />
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Instructor Analytics */}
                <section
                    className="admin-section"
                    id="instructor-analytics"
                    style={{ marginTop: "30px" }}
                >
                    <h2>
                        <ChartNoAxesCombined
                            size={23}
                            style={{
                                display: "inline",
                                verticalAlign: "middle",
                                marginRight: "9px"
                            }}
                        />
                        Student Performance Analytics
                    </h2>

                    <p className="section-subtitle">
                        Understand student progress across your assigned courses.
                    </p>

                    <button
                        onClick={downloadReport}
                        disabled={analyticsLoading || !analytics}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "9px",
                            padding: "12px 20px",
                            margin: "12px 0 22px",
                            background: "#176B68",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            cursor: analytics ? "pointer" : "not-allowed",
                            opacity: analytics ? 1 : 0.6,
                            fontWeight: "600"
                        }}
                    >
                        <ClipboardList size={18} />
                        Download Performance Report
                    </button>

                    {analyticsLoading && (
                        <p>Loading performance analytics...</p>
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
                                    <p>Average Student Score</p>
                                    <h2>{analytics.overview.averageScore}%</h2>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon purple">
                                        <ClipboardList />
                                    </div>
                                    <p>Assessment Completion</p>
                                    <h2>{analytics.overview.completionRate}%</h2>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon orange">
                                        <Trophy />
                                    </div>
                                    <p>Pass Rate</p>
                                    <h2>{analytics.overview.passRate}%</h2>
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                                    gap: "16px",
                                    margin: "18px 0 28px"
                                }}
                            >
                                <div className="stat-card">
                                    <p>Submitted Attempts</p>
                                    <h2>{analytics.overview.submittedAttempts}</h2>
                                </div>

                                <div className="stat-card">
                                    <p>Passed Attempts</p>
                                    <h2 style={{ color: "#176B68" }}>
                                        {analytics.overview.passedCount}
                                    </h2>
                                </div>

                                <div className="stat-card">
                                    <p>Failed Attempts</p>
                                    <h2 style={{ color: "#B65C45" }}>
                                        {analytics.overview.failedCount}
                                    </h2>
                                </div>
                            </div>

                            <div style={{ marginBottom: "28px" }}>
                                <h3 style={{ marginBottom: "16px" }}>
                                    Topic-wise Student Performance
                                </h3>

                                {analytics.topics.length === 0 ? (
                                    <div className="stat-card">
                                        <p>
                                            Topic analytics will appear when
                                            students submit assessments.
                                        </p>
                                    </div>
                                ) : (
                                    <div
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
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
                                                    <h3 style={{ fontSize: "16px", margin: 0 }}>
                                                        {topic.topic}
                                                    </h3>

                                                    <strong
                                                        style={{
                                                            color: topic.needsAttention
                                                                ? "#B65C45"
                                                                : "#176B68"
                                                        }}
                                                    >
                                                        {topic.percentage}%
                                                    </strong>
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
                                                            background: topic.needsAttention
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
                                                    {topic.earnedMarks} / {topic.totalMarks} marks
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <h3 style={{ marginBottom: "16px" }}>
                                    <AlertTriangle
                                        size={20}
                                        style={{
                                            display: "inline",
                                            verticalAlign: "middle",
                                            marginRight: "8px"
                                        }}
                                    />
                                    Topics Needing Attention
                                </h3>

                                {analytics.topicsNeedingAttention.length === 0 ? (
                                    <div className="stat-card">
                                        <p style={{ color: "#176B68" }}>
                                            <Trophy
                                                size={18}
                                                style={{
                                                    display: "inline",
                                                    verticalAlign: "middle",
                                                    marginRight: "7px"
                                                }}
                                            />
                                            No weak topics identified. Keep
                                            encouraging your students!
                                        </p>
                                    </div>
                                ) : (
                                    analytics.topicsNeedingAttention.map(
                                        (topic, index) => (
                                            <div
                                                className="stat-card"
                                                key={`${topic.courseId}-${topic.topic}-${index}`}
                                                style={{ marginBottom: "12px" }}
                                            >
                                                <h3 style={{ color: "#B65C45" }}>
                                                    {topic.topic}
                                                </h3>
                                                <p>{topic.courseName}</p>
                                                <p>
                                                    Average performance:{" "}
                                                    <strong>{topic.percentage}%</strong>
                                                </p>
                                                <p
                                                    style={{
                                                        fontSize: "13px",
                                                        color: "#777",
                                                        marginTop: "8px"
                                                    }}
                                                >
                                                    Consider providing additional
                                                    explanations and practice
                                                    assessments for this topic.
                                                </p>
                                            </div>
                                        )
                                    )
                                )}
                            </div>
                        </>
                    )}
                </section>

                {/* Assigned Courses */}
                <section className="admin-section" id="my-courses">
                    <h2>My Assigned Courses</h2>
                    <p className="section-subtitle">
                        Courses assigned to your instructor account.
                    </p>

                    {loading && <p>Loading courses...</p>}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {!loading && !error && courses.length === 0 && (
                        <p>No courses assigned to you yet.</p>
                    )}

                    {!loading && !error && courses.length > 0 && (
                        <div className="managed-course-list">
                            {courses.map((course) => (
                                <div
                                    className="managed-course-card"
                                    key={course._id}
                                    onClick={() =>
                                        navigate(`/instructor/courses/${course._id}`)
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
                                            {course.students?.length || 0} enrolled students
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

export default InstructorDashboard;
