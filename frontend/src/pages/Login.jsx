
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await login(email, password);

            if (user.role === "admin") {
                navigate("/admin");
            } else if (user.role === "instructor") {
                navigate("/instructor");
            } else {
                navigate("/student");
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="brand">
                    <div className="brand-icon">L</div>
                    <h1>LearnNext</h1>
                </div>

                <h2>Welcome back!</h2>

                <p className="login-subtitle">
                    Sign in to continue your learning journey.
                </p>

                <form onSubmit={handleSubmit} autoComplete="on">
                    <label htmlFor="login-email">Email Address</label>

                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="username"
                        required
                    />

                    <label htmlFor="login-password">Password</label>

                    <input
                        id="login-password"
                        name="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="register-link">
                    Don't have an account?{" "}
                    <Link to="/register">Create an account</Link>
                </p>

                <p className="login-footer">
                    Learn smarter. Grow faster. Achieve more.
                </p>
            </div>
        </div>
    );
};

export default Login;
