
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    ClipboardList,
    CheckCircle,
    XCircle,
    Clock,
    Download
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const AdminResults = () => {
    const navigate = useNavigate();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await API.get("/admin/assessment-results");
                setResults(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load assessment results."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, []);

    const downloadReport = () => {
        if (!results) return;

        const rows = [
            ["LearnNext - Admin Performance Report"],
            ["Generated On", new Date().toLocaleDateString()],
            [],
            ["Overall Statistics"],
            ["Metric", "Value"],
            ["Total Assessments", results.totalAssessments],
            ["Total Attempts", results.totalAttempts],
            ["Passed Attempts", results.passedAttempts],
            ["Failed Attempts", results.failedAttempts],
            [],
            ["Assessment Details"],
            [
                "Assessment",
                "Course",
                "Instructor",
                "Total Questions",
                "Duration (Minutes)",
                "Passing Marks",
                "Publication Status"
            ],
            ...results.assessments.map(assessment => [
                assessment.title,
                assessment.course?.title || "Unknown Course",
                assessment.instructor?.fullName || "Unknown",
                assessment.totalQuestions,
                assessment.duration,
                assessment.passingMarks,
                assessment.isPublished ? "Published" : "Not Published"
            ]),
            [],
            ["Student Attempt Details"],
            [
                "Assessment",
                "Course",
                "Student Name",
                "Student Email",
                "Score",
                "Total Marks",
                "Status",
                "Result"
            ],
            ...results.assessments.flatMap(assessment =>
                assessment.attempts.map(attempt => [
                    assessment.title,
                    assessment.course?.title || "Unknown Course",
                    attempt.student?.fullName || "Unknown Student",
                    attempt.student?.email || "No email",
                    attempt.status === "submitted" ? attempt.score : "-",
                    attempt.totalMarks ?? "-",
                    attempt.status === "submitted" ? "Submitted" : "In Progress",
                    attempt.status === "submitted"
                        ? (attempt.passed ? "Passed" : "Failed")
                        : "Not Available"
                ])
            )
        ];

        const csvContent = rows.map(row =>
            row.map(value => {
                const safeValue = String(value ?? "").replace(/"/g, '""');
                return `"${safeValue}"`;
            }).join(",")
        ).join("\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `LearnNext_Admin_Report_${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    if (loading) {
        return <div className="admin-main">Loading assessment results...</div>;
    }

    if (error) {
        return (
            <div className="admin-main">
                <p className="error-message">{error}</p>
                <button onClick={() => navigate("/admin")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="admin-main">
            <header className="admin-header">
                <div>
                    <h1>Assessment Results</h1>
                    <p>Monitor assessments and student performance.</p>
                </div>

                <button onClick={() => navigate("/admin")}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </button>
            </header>

            <button
                onClick={downloadReport}
                disabled={!results}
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
                    cursor: results ? "pointer" : "not-allowed",
                    opacity: results ? 1 : 0.6,
                    fontWeight: "600"
                }}
            >
                <Download size={18} />
                Download Admin Performance Report
            </button>

            <section className="admin-stats">
                <div className="stat-card">
                    <ClipboardList />
                    <p>Total Assessments</p>
                    <h2>{results.totalAssessments}</h2>
                </div>

                <div className="stat-card">
                    <Clock />
                    <p>Total Attempts</p>
                    <h2>{results.totalAttempts}</h2>
                </div>

                <div className="stat-card">
                    <CheckCircle />
                    <p>Passed</p>
                    <h2>{results.passedAttempts}</h2>
                </div>

                <div className="stat-card">
                    <XCircle />
                    <p>Failed</p>
                    <h2>{results.failedAttempts}</h2>
                </div>
            </section>

            {results.assessments.map((assessment) => (
                <section className="admin-section" key={assessment._id}>
                    <h2>{assessment.title}</h2>

                    <p>
                        Course: {assessment.course?.title || "Unknown Course"}
                    </p>

                    <p>
                        Instructor: {assessment.instructor?.fullName || "Unknown"}
                    </p>

                    <p>
                        Questions: {assessment.totalQuestions} |
                        Duration: {assessment.duration} minutes
                    </p>

                    <p>
                        Passing Marks: {assessment.passingMarks}
                    </p>

                    <p>
                        Status: {assessment.isPublished ? "Published" : "Not Published"}
                    </p>

                    <h3>Student Attempts</h3>

                    {assessment.attempts.length === 0 ? (
                        <p>No students have attempted this assessment yet.</p>
                    ) : (
                        assessment.attempts.map((attempt) => (
                            <div className="course-row" key={attempt.attemptId}>
                                <div>
                                    <h3>
                                        {attempt.student?.fullName || "Unknown Student"}
                                    </h3>

                                    <p>{attempt.student?.email || "No email"}</p>

                                    {attempt.status === "submitted" ? (
                                        <>
                                            <p>
                                                Score: {attempt.score}/{attempt.totalMarks}
                                            </p>

                                            <p>
                                                Result: {attempt.passed ? "Passed" : "Failed"}
                                            </p>
                                        </>
                                    ) : (
                                        <p>Assessment in progress</p>
                                    )}
                                </div>

                                {attempt.status === "submitted" ? (
                                    attempt.passed ? (
                                        <span className="result-passed">Passed</span>
                                    ) : (
                                        <span className="result-failed">Failed</span>
                                    )
                                ) : (
                                    <span>In Progress</span>
                                )}
                            </div>
                        ))
                    )}
                </section>
            ))}
        </div>
    );
};

export default AdminResults;
