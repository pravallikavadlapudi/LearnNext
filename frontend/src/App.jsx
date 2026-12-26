
import {
    Routes,
    Route,
    Navigate,
    useNavigate,
    useLocation
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import AdminResults from "./pages/AdminResults";
import UserManagement from "./pages/UserManagement";
import CourseManagement from "./pages/CourseManagement";
import InstructorDashboard from "./pages/InstructorDashboard";
import InstructorCourseDetails from "./pages/InstructorCourseDetails";
import StudentDashboard from "./pages/StudentDashboard";
import StudentCourseDetails from "./pages/StudentCourseDetails";
import StudentAssessment from "./pages/StudentAssessment";

import ProtectedRoute from "./components/ProtectedRoute";
import LearnNextAI from "./components/LearnNextAI";

const Dashboard = ({ title }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="dashboard">
            <h1>LearnNext</h1>
            <h2>{title}</h2>
            <p>Welcome, {user?.fullName}!</p>
            <p>Role: {user?.role}</p>
            <button onClick={handleLogout}>Logout</button>
        </div>
    );
};

const Unauthorized = () => (
    <div className="dashboard">
        <h2>Access Denied</h2>
        <p>You are not authorized to view this page.</p>
    </div>
);

function App() {
    const { user } = useAuth();
    const location = useLocation();

    const showAI =
        Boolean(user) &&
        !location.pathname.startsWith("/student/assessments/");

    return (
        <>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<UserManagement />} />
                    <Route path="/admin/courses" element={<CourseManagement />} />
                    <Route path="/admin/results" element={<AdminResults />} />
                </Route>

                {/* Instructor Routes */}
                <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
                    <Route path="/instructor" element={<InstructorDashboard />} />
                    <Route
                        path="/instructor/courses/:id"
                        element={<InstructorCourseDetails />}
                    />
                </Route>

                {/* Student Routes */}
                <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
                    <Route path="/student" element={<StudentDashboard />} />
                    <Route
                        path="/student/courses/:id"
                        element={<StudentCourseDetails />}
                    />
                    <Route
                        path="/student/assessments/:id"
                        element={<StudentAssessment />}
                    />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {showAI && <LearnNextAI />}
        </>
    );
}

export default App;
