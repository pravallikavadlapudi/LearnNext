
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    Users,
    FileText,
    Plus,
    Download,
    ClipboardList,
    Sparkles,
    Edit,
    CheckCircle,
    Trash2
} from "lucide-react";
import API from "../services/api";

const emptyQuestion = () => ({
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    explanation: "",
    topic: "",
    difficulty: "medium",
    marks: 1
});

const InstructorCourseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [materials, setMaterials] = useState([]);
    const [assessments, setAssessments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deletingMaterialId, setDeletingMaterialId] = useState(null);
    const [deletingAssessmentId, setDeletingAssessmentId] = useState(null);
    const [generating, setGenerating] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [showMaterialForm, setShowMaterialForm] = useState(false);
    const [showAssessmentForm, setShowAssessmentForm] = useState(false);
    const [showAIForm, setShowAIForm] = useState(false);

    const [selectedFile, setSelectedFile] = useState(null);

    const [materialData, setMaterialData] = useState({
        title: "",
        description: ""
    });

    const [assessmentData, setAssessmentData] = useState({
        title: "",
        description: "",
        duration: 15,
        passingMarks: 3,
        questions: [emptyQuestion()]
    });

    const [aiData, setAiData] = useState({
        title: "",
        description: "",
        topic: "",
        difficulty: "medium",
        numberOfQuestions: 5,
        duration: 15,
        passingMarks: 3,
        materialContent: ""
    });

    const [editingAssessment, setEditingAssessment] = useState(null);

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

    useEffect(() => {
        fetchCourseDetails();
    }, [id]);

    const handleMaterialChange = (e) => {
        setMaterialData({
            ...materialData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];

        setSelectedFile(file || null);

        if (file && !materialData.title) {
            setMaterialData(previous => ({
                ...previous,
                title: file.name.replace(/\.[^/.]+$/, "")
            }));
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (!selectedFile) {
            setError("Please select a file.");
            return;
        }

        const uploadData = new FormData();

        uploadData.append("title", materialData.title);
        uploadData.append("description", materialData.description);
        uploadData.append("courseId", id);
        uploadData.append("file", selectedFile);

        setUploading(true);

        try {
            await API.post("/materials", uploadData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            setMessage("Learning material uploaded successfully!");

            setMaterialData({
                title: "",
                description: ""
            });

            setSelectedFile(null);
            e.target.reset();
            setShowMaterialForm(false);

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to upload learning material."
            );
        } finally {
            setUploading(false);
        }
    };

    // Delete uploaded learning material
    const handleDeleteMaterial = async (materialId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this learning material? This will also remove its uploaded file."
        );

        if (!confirmed) return;

        setError("");
        setMessage("");
        setDeletingMaterialId(materialId);

        try {
            await API.delete(`/materials/${materialId}`);

            setMessage("Learning material deleted successfully!");

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete learning material."
            );
        } finally {
            setDeletingMaterialId(null);
        }
    };

    // Delete assessment
    const handleDeleteAssessment = async (assessmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this assessment? Assessments with existing student attempts cannot be deleted because student performance records must be preserved."
        );

        if (!confirmed) return;

        setError("");
        setMessage("");
        setDeletingAssessmentId(assessmentId);

        try {
            await API.delete(`/assessments/${assessmentId}`);

            setMessage("Assessment deleted successfully!");

            if (editingAssessment?._id === assessmentId) {
                setEditingAssessment(null);
            }

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete assessment."
            );
        } finally {
            setDeletingAssessmentId(null);
        }
    };

    const handleAssessmentChange = (e) => {
        setAssessmentData({
            ...assessmentData,
            [e.target.name]: e.target.value
        });
    };

    const handleQuestionChange = (index, field, value) => {
        const updatedQuestions = [...assessmentData.questions];

        updatedQuestions[index] = {
            ...updatedQuestions[index],
            [field]: value
        };

        setAssessmentData({
            ...assessmentData,
            questions: updatedQuestions
        });
    };

    const handleOptionChange = (questionIndex, optionIndex, value) => {
        const updatedQuestions = [...assessmentData.questions];

        const oldOption =
            updatedQuestions[questionIndex].options[optionIndex];

        updatedQuestions[questionIndex].options[optionIndex] = value;

        if (
            updatedQuestions[questionIndex].correctAnswer === oldOption
        ) {
            updatedQuestions[questionIndex].correctAnswer = value;
        }

        setAssessmentData({
            ...assessmentData,
            questions: updatedQuestions
        });
    };

    const addQuestion = () => {
        setAssessmentData({
            ...assessmentData,
            questions: [
                ...assessmentData.questions,
                emptyQuestion()
            ]
        });
    };

    const removeQuestion = (index) => {
        if (assessmentData.questions.length === 1) {
            setError("An assessment must contain at least one question.");
            return;
        }

        setAssessmentData({
            ...assessmentData,
            questions: assessmentData.questions.filter(
                (_, i) => i !== index
            )
        });
    };

    const validateQuestions = (questions) => {
        for (const question of questions) {
            if (
                !question.questionText.trim() ||
                question.options.length !== 4 ||
                question.options.some(option => !option.trim()) ||
                !question.correctAnswer ||
                !question.options.includes(question.correctAnswer) ||
                !question.explanation.trim() ||
                !question.topic.trim()
            ) {
                setError(
                    "Please complete every question, all four options, correct answer, explanation and topic."
                );
                return false;
            }
        }

        return true;
    };

    const handleCreateAssessment = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (!validateQuestions(assessmentData.questions)) return;

        setSaving(true);

        try {
            await API.post("/assessments", {
                ...assessmentData,
                courseId: id,
                duration: Number(assessmentData.duration),
                passingMarks: Number(assessmentData.passingMarks),
                questions: assessmentData.questions.map(question => ({
                    ...question,
                    marks: Number(question.marks)
                }))
            });

            setMessage("Assessment created successfully! Review it before publishing.");

            setAssessmentData({
                title: "",
                description: "",
                duration: 15,
                passingMarks: 3,
                questions: [emptyQuestion()]
            });

            setShowAssessmentForm(false);

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create assessment."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleAIChange = (e) => {
        setAiData({
            ...aiData,
            [e.target.name]: e.target.value
        });
    };

    const handleGenerateAI = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        setGenerating(true);

        try {
            const response = await API.post(
                "/assessments/generate-ai",
                {
                    ...aiData,
                    courseId: id,
                    numberOfQuestions: Number(aiData.numberOfQuestions),
                    duration: Number(aiData.duration),
                    passingMarks: Number(aiData.passingMarks)
                }
            );

            const assessment = response.data.assessment;

            setEditingAssessment({
                ...assessment,
                questions: assessment.questions.map(question => ({
                    ...question,
                    options: [...question.options]
                }))
            });

            setShowAIForm(false);

            setMessage(
                "AI questions generated successfully. Review and edit them below before publishing."
            );

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate AI questions."
            );
        } finally {
            setGenerating(false);
        }
    };

    const handleEditAIQuestion = (index, field, value) => {
        setEditingAssessment(previous => {
            const questions = [...previous.questions];

            questions[index] = {
                ...questions[index],
                [field]: value
            };

            return {
                ...previous,
                questions
            };
        });
    };

    const handleEditAIOption = (questionIndex, optionIndex, value) => {
        setEditingAssessment(previous => {
            const questions = [...previous.questions];

            const oldOption = questions[questionIndex].options[optionIndex];

            questions[questionIndex].options[optionIndex] = value;

            if (questions[questionIndex].correctAnswer === oldOption) {
                questions[questionIndex].correctAnswer = value;
            }

            return {
                ...previous,
                questions
            };
        });
    };

    const handleRemoveAIQuestion = (index) => {
        if (editingAssessment.questions.length === 1) {
            setError("At least one question is required.");
            return;
        }

        setEditingAssessment(previous => ({
            ...previous,
            questions: previous.questions.filter(
                (_, i) => i !== index
            )
        }));
    };

    const handleSaveAIReview = async () => {
        setError("");
        setMessage("");

        if (!validateQuestions(editingAssessment.questions)) return;

        setSaving(true);

        try {
            await API.put(
                `/assessments/${editingAssessment._id}`,
                {
                    title: editingAssessment.title,
                    description: editingAssessment.description,
                    duration: Number(editingAssessment.duration),
                    passingMarks: Number(editingAssessment.passingMarks),
                    questions: editingAssessment.questions.map(question => ({
                        ...question,
                        marks: Number(question.marks)
                    }))
                }
            );

            setMessage("Assessment review saved successfully!");

            setEditingAssessment(null);

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save assessment."
            );
        } finally {
            setSaving(false);
        }
    };

    const handlePublish = async (assessmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to publish this assessment? Students will be able to attempt it."
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await API.patch(
                `/assessments/${assessmentId}/publish`
            );

            setMessage("Assessment published successfully!");

            await fetchCourseDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to publish assessment."
            );
        }
    };

    if (loading) {
        return (
            <div className="admin-main">
                Loading course details...
            </div>
        );
    }

    if (error && !course) {
        return (
            <div className="admin-main">
                <p className="error-message">{error}</p>
                <button onClick={() => navigate("/instructor")}>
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

                <button onClick={() => navigate("/instructor")}>
                    <ArrowLeft size={16} /> Back
                </button>
            </header>

            <section className="welcome-banner">
                <div>
                    <h2>Course Overview</h2>
                    <p>{course?.description}</p>
                </div>
                <BookOpen size={50} />
            </section>

            <section className="admin-stats">

                <div className="stat-card">
                    <div className="stat-icon purple">
                        <BookOpen />
                    </div>
                    <p>Course Materials</p>
                    <h2>{materials.length}</h2>
                </div>

                <div className="stat-card">
                    <div className="stat-icon blue">
                        <Users />
                    </div>
                    <p>Enrolled Students</p>
                    <h2>{course?.students?.length || 0}</h2>
                </div>

                <div className="stat-card">
                    <div className="stat-icon purple">
                        <ClipboardList />
                    </div>
                    <p>Assessments</p>
                    <h2>{assessments.length}</h2>
                </div>

            </section>

            {/* LEARNING MATERIALS */}

            <section className="admin-section">

                <div className="course-management-header">
                    <div>
                        <h2>Learning Materials</h2>
                        <p className="section-subtitle">
                            Upload and manage study resources.
                        </p>
                    </div>

                    <button onClick={() => setShowMaterialForm(!showMaterialForm)}>
                        <Plus size={17} />
                        {showMaterialForm ? "Cancel" : "Add Material"}
                    </button>
                </div>

                {showMaterialForm && (
                    <form className="course-form" onSubmit={handleUpload}>

                        <label>Material Title</label>
                        <input
                            name="title"
                            value={materialData.title}
                            onChange={handleMaterialChange}
                            placeholder="Enter material title"
                            required
                        />

                        <label>Description</label>
                        <textarea
                            name="description"
                            value={materialData.description}
                            onChange={handleMaterialChange}
                            placeholder="Enter material description"
                            required
                        />

                        <label>Select File</label>

                        <input
                            type="file"
                            accept=".pdf,.ppt,.pptx,.doc,.docx"
                            onChange={handleFileChange}
                            required
                        />

                        {selectedFile && (
                            <p className="selected-file">
                                Selected: {selectedFile.name}
                            </p>
                        )}

                        <p className="file-help">
                            Allowed: PDF, PPT, PPTX, DOC, DOCX. Maximum size: 10 MB.
                        </p>

                        <button type="submit" disabled={uploading}>
                            {uploading ? "Uploading..." : "Upload Material"}
                        </button>

                    </form>
                )}

                {materials.length === 0 && (
                    <p>No learning materials uploaded yet.</p>
                )}

                {materials.map(material => (
                    <div className="course-row" key={material._id}>
                        <div>
                            <h3>
                                <FileText size={17} /> {material.title}
                            </h3>
                            <p>{material.description}</p>
                            <span>{material.fileType}</span>
                        </div>

                        <div className="assessment-actions">
                            <a
                                href={`http://localhost:5000${material.fileUrl}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <Download size={17} /> Open File
                            </a>

                            <button
                                type="button"
                                className="danger-button"
                                onClick={() => handleDeleteMaterial(material._id)}
                                disabled={deletingMaterialId === material._id}
                            >
                                <Trash2 size={15} />
                                {deletingMaterialId === material._id
                                    ? "Deleting..."
                                    : "Delete"}
                            </button>
                        </div>
                    </div>
                ))}

            </section>

            {/* ASSESSMENT MANAGEMENT */}

            <section className="admin-section">

                <div className="course-management-header">
                    <div>
                        <h2>Assessment Management</h2>
                        <p className="section-subtitle">
                            Create assessments manually or generate questions using AI.
                        </p>
                    </div>
                </div>

                <div className="assessment-actions">
                    <button
                        onClick={() => {
                            setShowAssessmentForm(!showAssessmentForm);
                            setShowAIForm(false);
                            setEditingAssessment(null);
                        }}
                    >
                        <Plus size={17} />
                        Create Manually
                    </button>

                    <button
                        onClick={() => {
                            setShowAIForm(!showAIForm);
                            setShowAssessmentForm(false);
                            setEditingAssessment(null);
                        }}
                    >
                        <Sparkles size={17} />
                        Generate with AI
                    </button>
                </div>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {/* MANUAL ASSESSMENT FORM */}

                {showAssessmentForm && (
                    <form
                        className="course-form assessment-form"
                        onSubmit={handleCreateAssessment}
                    >
                        <h3>Create New Assessment</h3>

                        <label>Assessment Title</label>
                        <input
                            name="title"
                            value={assessmentData.title}
                            onChange={handleAssessmentChange}
                            required
                            placeholder="Example: Java OOP Assessment"
                        />

                        <label>Description</label>
                        <textarea
                            name="description"
                            value={assessmentData.description}
                            onChange={handleAssessmentChange}
                            placeholder="Assessment description"
                        />

                        <label>Duration (minutes)</label>
                        <input
                            type="number"
                            name="duration"
                            min="1"
                            value={assessmentData.duration}
                            onChange={handleAssessmentChange}
                            required
                        />

                        <label>Passing Marks</label>
                        <input
                            type="number"
                            name="passingMarks"
                            min="0"
                            value={assessmentData.passingMarks}
                            onChange={handleAssessmentChange}
                            required
                        />

                        {assessmentData.questions.map((question, index) => (
                            <div className="question-editor" key={index}>
                                <div className="question-editor-header">
                                    <h4>Question {index + 1}</h4>

                                    <button
                                        type="button"
                                        className="danger-button"
                                        onClick={() => removeQuestion(index)}
                                    >
                                        <Trash2 size={15} />
                                        Remove
                                    </button>
                                </div>

                                <label>Question</label>
                                <textarea
                                    value={question.questionText}
                                    onChange={e =>
                                        handleQuestionChange(
                                            index,
                                            "questionText",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <label>Four Options</label>

                                {question.options.map((option, optionIndex) => (
                                    <input
                                        key={optionIndex}
                                        value={option}
                                        placeholder={`Option ${optionIndex + 1}`}
                                        onChange={e =>
                                            handleOptionChange(
                                                index,
                                                optionIndex,
                                                e.target.value
                                            )
                                        }
                                        required
                                    />
                                ))}

                                <label>Correct Answer</label>
                                <select
                                    value={question.correctAnswer}
                                    onChange={e =>
                                        handleQuestionChange(
                                            index,
                                            "correctAnswer",
                                            e.target.value
                                        )
                                    }
                                    required
                                >
                                    <option value="">Select correct option</option>
                                    {question.options.filter(option => option.trim()).map((option, optionIndex) => (
                                        <option key={optionIndex} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>

                                <label>Explanation</label>
                                <textarea
                                    value={question.explanation}
                                    onChange={e =>
                                        handleQuestionChange(
                                            index,
                                            "explanation",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <label>Topic</label>
                                <input
                                    value={question.topic}
                                    onChange={e =>
                                        handleQuestionChange(
                                            index,
                                            "topic",
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <label>Difficulty</label>
                                <select
                                    value={question.difficulty}
                                    onChange={e =>
                                        handleQuestionChange(
                                            index,
                                            "difficulty",
                                            e.target.value
                                        )
                                    }
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>

                                <label>Marks</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={question.marks}
                                    onChange={e =>
                                        handleQuestionChange(
                                            index,
                                            "marks",
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            </div>
                        ))}

                        <button type="button" onClick={addQuestion}>
                            <Plus size={16} /> Add Question
                        </button>

                        <button type="submit" disabled={saving}>
                            {saving ? "Creating..." : "Create Assessment"}
                        </button>
                    </form>
                )}

                {/* AI GENERATION FORM */}

                {showAIForm && (
                    <form
                        className="course-form assessment-form"
                        onSubmit={handleGenerateAI}
                    >
                        <h3>
                            <Sparkles size={19} /> Generate Questions with Gemini AI
                        </h3>

                        <label>Assessment Title</label>
                        <input
                            name="title"
                            value={aiData.title}
                            onChange={handleAIChange}
                            placeholder="Example: Java OOP Test"
                            required
                        />

                        <label>Description</label>
                        <textarea
                            name="description"
                            value={aiData.description}
                            onChange={handleAIChange}
                            placeholder="Assessment description"
                        />

                        <label>Topic</label>
                        <input
                            name="topic"
                            value={aiData.topic}
                            onChange={handleAIChange}
                            placeholder="Example: Inheritance and Polymorphism"
                            required
                        />

                        <label>Difficulty</label>
                        <select
                            name="difficulty"
                            value={aiData.difficulty}
                            onChange={handleAIChange}
                        >
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>

                        <label>Number of Questions (1–20)</label>
                        <input
                            type="number"
                            name="numberOfQuestions"
                            min="1"
                            max="20"
                            value={aiData.numberOfQuestions}
                            onChange={handleAIChange}
                            required
                        />

                        <label>Duration (minutes)</label>
                        <input
                            type="number"
                            name="duration"
                            min="1"
                            value={aiData.duration}
                            onChange={handleAIChange}
                            required
                        />

                        <label>Passing Marks</label>
                        <input
                            type="number"
                            name="passingMarks"
                            min="0"
                            value={aiData.passingMarks}
                            onChange={handleAIChange}
                            required
                        />

                        <label>Optional Study Material Text</label>
                        <textarea
                            name="materialContent"
                            value={aiData.materialContent}
                            onChange={handleAIChange}
                            placeholder="Paste relevant study material here for context-based question generation."
                        />

                        <button type="submit" disabled={generating}>
                            <Sparkles size={16} />
                            {generating ? "Generating Questions..." : "Generate AI Questions"}
                        </button>
                    </form>
                )}

                {/* REVIEW AI-GENERATED ASSESSMENT */}

                {editingAssessment && (
                    <div className="assessment-form">
                        <h3>Review AI-Generated Assessment</h3>

                        <p className="section-subtitle">
                            Check every question and answer before saving and publishing.
                        </p>

                        <label>Assessment Title</label>
                        <input
                            value={editingAssessment.title}
                            onChange={e =>
                                setEditingAssessment({
                                    ...editingAssessment,
                                    title: e.target.value
                                })
                            }
                        />

                        <label>Description</label>
                        <textarea
                            value={editingAssessment.description || ""}
                            onChange={e =>
                                setEditingAssessment({
                                    ...editingAssessment,
                                    description: e.target.value
                                })
                            }
                        />

                        <label>Duration</label>
                        <input
                            type="number"
                            min="1"
                            value={editingAssessment.duration}
                            onChange={e =>
                                setEditingAssessment({
                                    ...editingAssessment,
                                    duration: e.target.value
                                })
                            }
                        />

                        <label>Passing Marks</label>
                        <input
                            type="number"
                            min="0"
                            value={editingAssessment.passingMarks}
                            onChange={e =>
                                setEditingAssessment({
                                    ...editingAssessment,
                                    passingMarks: e.target.value
                                })
                            }
                        />

                        {editingAssessment.questions.map((question, index) => (
                            <div className="question-editor" key={question._id || index}>
                                <div className="question-editor-header">
                                    <h4>Question {index + 1}</h4>

                                    <button
                                        type="button"
                                        className="danger-button"
                                        onClick={() => handleRemoveAIQuestion(index)}
                                    >
                                        <Trash2 size={15} /> Remove
                                    </button>
                                </div>

                                <label>Question</label>
                                <textarea
                                    value={question.questionText}
                                    onChange={e =>
                                        handleEditAIQuestion(
                                            index,
                                            "questionText",
                                            e.target.value
                                        )
                                    }
                                />

                                <label>Options</label>

                                {question.options.map((option, optionIndex) => (
                                    <input
                                        key={optionIndex}
                                        value={option}
                                        onChange={e =>
                                            handleEditAIOption(
                                                index,
                                                optionIndex,
                                                e.target.value
                                            )
                                        }
                                    />
                                ))}

                                <label>Correct Answer</label>
                                <select
                                    value={question.correctAnswer}
                                    onChange={e =>
                                        handleEditAIQuestion(
                                            index,
                                            "correctAnswer",
                                            e.target.value
                                        )
                                    }
                                >
                                    {question.options.map((option, optionIndex) => (
                                        <option key={optionIndex} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>

                                <label>Explanation</label>
                                <textarea
                                    value={question.explanation}
                                    onChange={e =>
                                        handleEditAIQuestion(
                                            index,
                                            "explanation",
                                            e.target.value
                                        )
                                    }
                                />

                                <label>Topic</label>
                                <input
                                    value={question.topic}
                                    onChange={e =>
                                        handleEditAIQuestion(
                                            index,
                                            "topic",
                                            e.target.value
                                        )
                                    }
                                />

                                <label>Difficulty</label>
                                <select
                                    value={question.difficulty}
                                    onChange={e =>
                                        handleEditAIQuestion(
                                            index,
                                            "difficulty",
                                            e.target.value
                                        )
                                    }
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>

                                <label>Marks</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={question.marks}
                                    onChange={e =>
                                        handleEditAIQuestion(
                                            index,
                                            "marks",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>
                        ))}

                        <div className="assessment-actions">
                            <button
                                type="button"
                                onClick={() =>
                                    setEditingAssessment(null)
                                }
                            >
                                Cancel Review
                            </button>

                            <button
                                type="button"
                                onClick={handleSaveAIReview}
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Review"}
                            </button>
                        </div>
                    </div>
                )}

                {/* ASSESSMENT LIST */}

                <h3 className="assessment-list-heading">
                    Created Assessments
                </h3>

                {assessments.length === 0 && (
                    <p>No assessments created yet.</p>
                )}

                {assessments.map(assessment => (
                    <div className="course-row" key={assessment._id}>
                        <div>
                            <h3>
                                <ClipboardList size={17} /> {assessment.title}
                            </h3>

                            <p>{assessment.description}</p>

                            <span>
                                {assessment.questions?.length || 0} Questions
                                {" | "}
                                {assessment.duration} Minutes
                                {" | "}
                                {assessment.isPublished
                                    ? "Published"
                                    : "Pending Review"}
                            </span>
                        </div>

                        <div className="assessment-actions">
                            {!assessment.isPublished && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAssessment({
                                                ...assessment,
                                                questions: assessment.questions.map(question => ({
                                                    ...question,
                                                    options: [...question.options]
                                                }))
                                            });

                                            setShowAIForm(false);
                                            setShowAssessmentForm(false);
                                        }}
                                    >
                                        <Edit size={15} /> Review
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handlePublish(assessment._id)}
                                    >
                                        <CheckCircle size={15} /> Publish
                                    </button>
                                </>
                            )}

                            {assessment.isPublished && (
                                <span className="published-label">
                                    <CheckCircle size={15} /> Published
                                </span>
                            )}

                            <button
                                type="button"
                                className="danger-button"
                                onClick={() => handleDeleteAssessment(assessment._id)}
                                disabled={deletingAssessmentId === assessment._id}
                            >
                                <Trash2 size={15} />
                                {deletingAssessmentId === assessment._id
                                    ? "Deleting..."
                                    : "Delete"}
                            </button>
                        </div>
                    </div>
                ))}

            </section>

        </div>
    );
};

export default InstructorCourseDetails;
