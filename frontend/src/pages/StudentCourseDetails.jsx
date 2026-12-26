
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    FileText,
    Download,
    ClipboardList,
    GraduationCap,
    CheckCircle,
    Clock
} from "lucide-react";
import API from "../services/api";

const StudentCourseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [materials, setMaterials] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCourseDetails = async () => {
            try {
                const courseResponse = await API.get(`/courses/${id}`);
                setCourse(courseResponse.data.course || courseResponse.data);

                const materialResponse = await API.get(
                    `/materials/course/${id}`
                );
                setMaterials(materialResponse.data.materials || []);

                const assessmentResponse = await API.get(
                    `/assessments/course/${id}`
                );
                setAssessments(
                    assessmentResponse.data.assessments || []
                );

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load course details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCourseDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="admin-main">
                Loading course details...
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-main">
                <p className="error-message">{error}</p>
                <button onClick={() => navigate("/student")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="admin-main">
            <header className="admin-header">
                <div>
                    <h1>{course?.title}</h1>
                    <p>{course?.subject}</p>
                </div>

                <button onClick={() => navigate("/student")}>
                    <ArrowLeft size={16} /> Back
                </button>
            </header>

            <section className="welcome-banner">
                <div>
                    <h2>Course Overview</h2>
                    <p>{course?.description}</p>
                    <p>
                        Instructor:{" "}
                        {course?.instructor?.fullName ||
                            "LearnNext Instructor"}
                    </p>
                </div>
                <GraduationCap size={50} />
            </section>

            <section className="admin-stats">
                <div className="stat-card">
                    <div className="stat-icon purple">
                        <BookOpen />
                    </div>
                    <p>Learning Materials</p>
                    <h2>{materials.length}</h2>
                </div>

                <div className="stat-card">
                    <div className="stat-icon blue">
                        <ClipboardList />
                    </div>
                    <p>Assessments</p>
                    <h2>{assessments.length}</h2>
                </div>
            </section>

            <section className="admin-section">
                <h2>Learning Materials</h2>
                <p className="section-subtitle">
                    Access your instructor's uploaded study resources.
                </p>

                {materials.length === 0 && (
                    <p>No learning materials available yet.</p>
                )}

                {materials.map((material) => (
                    <div className="course-row" key={material._id}>
                        <div>
                            <h3>
                                <FileText size={17} /> {material.title}
                            </h3>
                            <p>{material.description}</p>
                            <span>{material.fileType}</span>
                        </div>

                        <a
                            href={`http://localhost:5000${material.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <Download size={17} /> Open File
                        </a>
                    </div>
                ))}
            </section>

            <section className="admin-section">
                <h2>Assessments</h2>
                <p className="section-subtitle">
                    Complete the assessments published by your instructor.
                </p>

                {assessments.length === 0 && (
                    <p>No published assessments available yet.</p>
                )}

                {assessments.map((assessment) => (
                    <div className="course-row" key={assessment._id}>
                        <div>
                            <h3>
                                <ClipboardList size={17} />{" "}
                                {assessment.title}
                            </h3>

                            <p>{assessment.description}</p>

                            <span>
                                Duration: {assessment.duration} minutes
                            </span>

                            {assessment.status === "completed" && (
                                <p>
                                    <CheckCircle
                                        size={15}
                                        color="green"
                                    />{" "}
                                    Completed — Score:{" "}
                                    {assessment.score}/
                                    {assessment.totalMarks}
                                </p>
                            )}

                            {assessment.status === "in_progress" && (
                                <p>
                                    <Clock size={15} color="orange" />{" "}
                                    Assessment in progress
                                </p>
                            )}

                            {assessment.status === "expired" && (
                                <p>
                                    Assessment time expired. Please contact
                                    your instructor.
                                </p>
                            )}
                        </div>

                        {assessment.status === "completed" ? (
                            <button disabled>
                                <CheckCircle size={16} /> Completed
                            </button>
                        ) : assessment.status === "expired" ? (
                            <button disabled>
                                Time Expired
                            </button>
                        ) : (
                            <button
                                onClick={() =>
                                    navigate(
                                        `/student/assessments/${assessment._id}`
                                    )
                                }
                            >
                                {assessment.status === "in_progress"
                                    ? "Resume Assessment"
                                    : "Start Assessment"}
                            </button>
                        )}
                    </div>
                ))}
            </section>
        </div>
    );
};

export default StudentCourseDetails;
