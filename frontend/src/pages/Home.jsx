
import {
    ArrowRight,
    BookOpen,
    BrainCircuit,
    ChartNoAxesCombined,
    GraduationCap,
    Users,
    ShieldCheck,
    Sparkles,
    CheckCircle2,
    Menu,
    X
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();

    const features = [
        {
            icon: BookOpen,
            title: "Smart Learning",
            description:
                "Access organized course materials and learning resources in one place."
        },
        {
            icon: BrainCircuit,
            title: "AI-Powered Assessments",
            description:
                "Generate intelligent assessments with AI and customize questions."
        },
        {
            icon: ChartNoAxesCombined,
            title: "Performance Analytics",
            description:
                "Understand learning progress through scores and performance insights."
        },
        {
            icon: Sparkles,
            title: "Personalized Growth",
            description:
                "Identify improvement areas and receive recommendations to learn better."
        }
    ];

    const roles = [
        {
            icon: GraduationCap,
            title: "For Students",
            description:
                "Explore learning materials, take assessments, track your progress and improve your skills.",
            points: [
                "Access enrolled courses",
                "Attempt timed assessments",
                "Track learning performance"
            ]
        },
        {
            icon: BookOpen,
            title: "For Instructors",
            description:
                "Manage learning resources, create AI-powered assessments and monitor student performance.",
            points: [
                "Upload course materials",
                "Create and review assessments",
                "Monitor student results"
            ]
        },
        {
            icon: ShieldCheck,
            title: "For Administrators",
            description:
                "Manage platform users, organize courses and monitor overall learning activities.",
            points: [
                "Manage students and instructors",
                "Organize courses",
                "Monitor assessment results"
            ]
        }
    ];

    const handleGetStarted = () => {
        navigate("/register");
    };

    return (
        <div className="home-page">

            {/* Navigation */}
            <nav className="home-navbar">
                <Link to="/" className="home-logo">
                    <span className="logo-icon">
                        <GraduationCap size={25} />
                    </span>
                    <span>Learn<span>Next</span></span>
                </Link>

                <div className={`home-nav-links ${menuOpen ? "show-menu" : ""}`}>
                    <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
                    <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
                    <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
                    <a href="#roles" onClick={() => setMenuOpen(false)}>Who It's For</a>

                    <div className="mobile-nav-actions">
                        <Link to="/login" className="nav-login">Login</Link>
                        <Link to="/register" className="nav-get-started">Get Started</Link>
                    </div>
                </div>

                <div className="home-nav-actions">
                    <Link to="/login" className="nav-login">Login</Link>
                    <Link to="/register" className="nav-get-started">
                        Get Started <ArrowRight size={16} />
                    </Link>
                </div>

                <button
                    className="mobile-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>
            </nav>

            {/* Hero Section */}
            <section className="home-hero" id="home">
                <div className="hero-content">
                    <div className="hero-label">
                        <Sparkles size={15} />
                        A Smarter Way to Learn
                    </div>

                    <h1>
                        Learn Smarter.
                        <br />
                        <span>Perform Better.</span>
                        <br />
                        Grow Beyond.
                    </h1>

                    <p className="hero-description">
                        Discover a smarter learning experience with AI-powered
                        assessments, organized study resources and meaningful
                        performance insights. Everything you need to learn,
                        evaluate and grow — all in one platform.
                    </p>

                    <div className="hero-buttons">
                        <button
                            className="primary-home-button"
                            onClick={handleGetStarted}
                        >
                            Get Started <ArrowRight size={18} />
                        </button>

                        <a href="#features" className="secondary-home-button">
                            Explore Features
                        </a>
                    </div>

                    <div className="hero-trust">
                        <span><CheckCircle2 size={16} /> Smart learning</span>
                        <span><CheckCircle2 size={16} /> AI-powered assessments</span>
                        <span><CheckCircle2 size={16} /> Performance tracking</span>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-glow"></div>

                    <div className="learning-card main-learning-card">
                        <div className="learning-card-top">
                            <div>
                                <span className="small-card-label">YOUR LEARNING SPACE</span>
                                <h3>Learning Dashboard</h3>
                            </div>
                            <div className="learning-card-icon">
                                <GraduationCap size={25} />
                            </div>
                        </div>

                        <div className="learning-welcome">
                            <span>Welcome to your next chapter</span>
                            <h2>Knowledge meets opportunity.</h2>
                        </div>

                        <div className="learning-progress">
                            <div className="progress-heading">
                                <span>Learning Journey</span>
                                <span>Keep Growing</span>
                            </div>
                            <div className="progress-track">
                                <div className="progress-fill"></div>
                            </div>
                        </div>

                        <div className="learning-mini-cards">
                            <div>
                                <BookOpen size={20} />
                                <strong>Courses</strong>
                                <span>Learn & Explore</span>
                            </div>
                            <div>
                                <BrainCircuit size={20} />
                                <strong>Assessments</strong>
                                <span>Practice & Improve</span>
                            </div>
                        </div>
                    </div>

                    <div className="floating-card floating-ai">
                        <span className="floating-icon"><Sparkles size={19} /></span>
                        <div>
                            <strong>AI-Powered</strong>
                            <span>Smarter assessments</span>
                        </div>
                    </div>

                    <div className="floating-card floating-growth">
                        <ChartNoAxesCombined size={23} />
                        <div>
                            <strong>Track Progress</strong>
                            <span>Understand your growth</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="home-features" id="features">
                <div className="section-heading">
                    <span className="section-eyebrow">WHAT WE OFFER</span>
                    <h2>Everything you need to <span>learn and grow</span></h2>
                    <p>
                        A connected learning experience designed to make
                        education more organized, intelligent and effective.
                    </p>
                </div>

                <div className="features-grid">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;

                        return (
                            <div className="feature-card" key={index}>
                                <div className="feature-icon">
                                    <Icon size={27} />
                                </div>
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                                <a href="#roles">
                                    Explore <ArrowRight size={15} />
                                </a>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* About */}
            <section className="home-about" id="about">
                <div className="about-visual">
                    <div className="about-circle">
                        <GraduationCap size={90} />
                    </div>
                    <div className="about-floating-note">
                        <BrainCircuit size={23} />
                        <div>
                            <strong>Learn Intelligently</strong>
                            <span>Improve Continuously</span>
                        </div>
                    </div>
                </div>

                <div className="about-content">
                    <span className="section-eyebrow">ABOUT LEARNNEXT</span>
                    <h2>Education that moves <span>you forward.</span></h2>
                    <p>
                        LearnNext brings students, instructors and
                        administrators together through a unified learning
                        environment.
                    </p>
                    <p>
                        From accessing study materials to creating AI-assisted
                        assessments and understanding performance, our goal
                        is to make every learning experience more meaningful.
                    </p>

                    <div className="about-points">
                        <span><CheckCircle2 /> Connected learning environment</span>
                        <span><CheckCircle2 /> AI-assisted assessment creation</span>
                        <span><CheckCircle2 /> Data-driven learning insights</span>
                    </div>

                    <button
                        className="primary-home-button"
                        onClick={handleGetStarted}
                    >
                        Join LearnNext <ArrowRight size={17} />
                    </button>
                </div>
            </section>

            {/* Roles */}
            <section className="home-roles" id="roles">
                <div className="section-heading">
                    <span className="section-eyebrow">ONE PLATFORM, THREE EXPERIENCES</span>
                    <h2>Designed for <span>everyone in learning</span></h2>
                    <p>
                        Different roles, connected experiences and a shared
                        goal of better education.
                    </p>
                </div>

                <div className="roles-grid">
                    {roles.map((role, index) => {
                        const Icon = role.icon;

                        return (
                            <div className="role-card" key={index}>
                                <div className="role-icon">
                                    <Icon size={29} />
                                </div>

                                <h3>{role.title}</h3>
                                <p>{role.description}</p>

                                <ul>
                                    {role.points.map((point, pointIndex) => (
                                        <li key={pointIndex}>
                                            <CheckCircle2 size={16} />
                                            {point}
                                        </li>
                                    ))}
                                </ul>

                                <Link to="/register" className="role-link">
                                    Get Started <ArrowRight size={16} />
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Call to Action */}
            <section className="home-cta">
                <div>
                    <span>YOUR NEXT CHAPTER STARTS HERE</span>
                    <h2>Ready to make learning more meaningful?</h2>
                    <p>
                        Take the next step towards a smarter and more
                        connected learning experience.
                    </p>
                </div>

                <button onClick={handleGetStarted}>
                    Get Started Today <ArrowRight size={18} />
                </button>
            </section>

            {/* Footer */}
            <footer className="home-footer">
                <div className="footer-brand">
                    <GraduationCap size={25} />
                    <strong>LearnNext</strong>
                </div>

                <p>
                    Learn smarter. Perform better. Grow beyond.
                </p>

                <div className="footer-links">
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>

                <div className="footer-bottom">
                    © {new Date().getFullYear()} LearnNext. All rights reserved.
                </div>
            </footer>

        </div>
    );
};

export default Home;

