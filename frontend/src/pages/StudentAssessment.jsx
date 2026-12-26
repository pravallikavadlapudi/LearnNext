
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, CheckCircle, Send } from "lucide-react";
import API from "../services/api";

const StudentAssessment = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [assessment, setAssessment] = useState(null);
    const [attemptId, setAttemptId] = useState("");
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    const started = useRef(false);
    const answersRef = useRef({});
    const saveQueue = useRef(Promise.resolve());

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        const startAssessment = async () => {
            try {
                const response = await API.post("/attempts/start", {
                    assessmentId: id
                });

                setAssessment(response.data);
                setAttemptId(response.data.attemptId);

                const savedAnswers = {};

                (response.data.answers || []).forEach(answer => {
                    savedAnswers[answer.questionId] = answer.selectedAnswer;
                });

                answersRef.current = savedAnswers;
                setAnswers(savedAnswers);

                const remaining = Math.max(
                    0,
                    Math.floor(
                        (new Date(response.data.expiresAt).getTime() -
                            Date.now()) / 1000
                    )
                );

                setTimeLeft(remaining);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to start assessment."
                );
            } finally {
                setLoading(false);
            }
        };

        startAssessment();
    }, [id]);

    const saveCurrentAnswers = async (currentAnswers) => {
        if (!attemptId) return;

        const answerList = Object.entries(currentAnswers).map(
            ([questionId, selectedAnswer]) => ({
                questionId,
                selectedAnswer
            })
        );

        setSaving(true);

        saveQueue.current = saveQueue.current
            .catch(() => {})
            .then(() =>
                API.put(`/attempts/${attemptId}/answers`, {
                    answers: answerList
                })
            );

        try {
            await saveQueue.current;
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save your answers."
            );
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        if (!attemptId || loading || result) return;

        const timer = setInterval(() => {
            const remaining = Math.max(
                0,
                Math.floor(
                    (new Date(assessment.expiresAt).getTime() -
                        Date.now()) / 1000
                )
            );

            setTimeLeft(remaining);
        }, 1000);

        return () => clearInterval(timer);
    }, [attemptId, loading, result, assessment]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };

    const handleAnswer = (questionId, selectedAnswer) => {
        const updatedAnswers = {
            ...answersRef.current,
            [questionId]: selectedAnswer
        };

        answersRef.current = updatedAnswers;
        setAnswers(updatedAnswers);

        saveCurrentAnswers(updatedAnswers);
    };

    const handleSubmit = async (automatic = false) => {
        if (submitting || result) return;

        if (!automatic) {
            const confirmed = window.confirm(
                "Are you sure you want to submit your assessment?"
            );

            if (!confirmed) return;
        }

        setSubmitting(true);
        setError("");

        try {
            if (!automatic) {
                await saveQueue.current.catch(() => {});

                await saveCurrentAnswers(answersRef.current);
                await saveQueue.current;
            }

            const response = await API.post(
                `/attempts/${attemptId}/submit`
            );

            setResult(response.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit assessment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        if (
            attemptId &&
            timeLeft === 0 &&
            !result &&
            !loading &&
            !submitting
        ) {
            handleSubmit(true);
        }
    }, [timeLeft, attemptId, result, loading, submitting]);

    if (loading) {
        return <div className="admin-main">Starting assessment...</div>;
    }

    if (error && !assessment) {
        return (
            <div className="admin-main">
                <p className="error-message">{error}</p>
                <button onClick={() => navigate(-1)}>
                    Go Back
                </button>
            </div>
        );
    }

    if (result) {
        return (
            <div className="admin-main">
                <section className="welcome-banner">
                    <div>
                        <h2>Assessment Completed!</h2>
                        <p>Your answers have been evaluated.</p>
                    </div>
                    <CheckCircle size={50} />
                </section>

                <section className="admin-stats">
                    <div className="stat-card">
                        <p>Your Score</p>
                        <h2>{result.score}/{result.totalMarks}</h2>
                    </div>

                    <div className="stat-card">
                        <p>Passing Marks</p>
                        <h2>{result.passingMarks}</h2>
                    </div>

                    <div className="stat-card">
                        <p>Result</p>
                        <h2>{result.passed ? "Passed" : "Failed"}</h2>
                    </div>
                </section>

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
                    <h1>{assessment?.title}</h1>
                    <p>Complete all questions before time expires.</p>
                </div>

                <div className="admin-profile">
                    <Clock size={18} />
                    <strong>{formatTime(timeLeft)}</strong>
                </div>
            </header>

            <section className="welcome-banner">
                <div>
                    <h2>Assessment in Progress</h2>
                    <p>
                        Your selected answers are saved automatically.
                    </p>
                    <small>
                        {saving ? "Saving answers..." : "All changes saved"}
                    </small>
                </div>
                <Clock size={45} />
            </section>

            {error && <p className="error-message">{error}</p>}

            {assessment?.questions?.map((question, index) => (
                <section className="admin-section" key={question._id}>
                    <h3>
                        Question {index + 1}: {question.questionText}
                    </h3>

                    <p>{question.marks} mark(s)</p>

                    <div className="assessment-options">
                        {question.options.map((option, optionIndex) => (
                            <label
                                key={optionIndex}
                                className="assessment-option"
                            >
                                <input
                                    type="radio"
                                    name={question._id}
                                    value={option}
                                    checked={answers[question._id] === option}
                                    onChange={() =>
                                        handleAnswer(question._id, option)
                                    }
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                </section>
            ))}

            <button
                onClick={() => handleSubmit(false)}
                disabled={submitting}
            >
                <Send size={16} />
                {submitting ? "Submitting..." : "Submit Assessment"}
            </button>
        </div>
    );
};

export default StudentAssessment;
