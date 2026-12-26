
import { useEffect, useState } from "react";
import {
    Search,
    Users,
    ArrowLeft,
    UserPlus,
    UserRoundPlus,
    Mail,
    LockKeyhole,
    User,
    ShieldCheck,
    X,
    Trash2,
    Pencil
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const UserManagement = () => {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingUserId, setDeletingUserId] = useState(null);

    const [showInstructorForm, setShowInstructorForm] = useState(false);
    const [instructorData, setInstructorData] = useState({
        fullName: "",
        email: "",
        password: ""
    });

    const [creatingInstructor, setCreatingInstructor] = useState(false);
    const [formError, setFormError] = useState("");
    const [formMessage, setFormMessage] = useState("");

    // Edit User
    const [editingUser, setEditingUser] = useState(null);
    const [editData, setEditData] = useState({
        fullName: "",
        email: ""
    });
    const [savingUser, setSavingUser] = useState(false);
    const [editError, setEditError] = useState("");

    // Fetch Users
    const fetchUsers = async () => {
        try {
            const response = await API.get("/admin/users");
            setUsers(response.data.users);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Activate / Deactivate User
    const handleStatusChange = async (id, currentStatus) => {
        try {
            await API.patch(`/admin/users/${id}/status`, {
                isActive: !currentStatus
            });

            setUsers((previousUsers) =>
                previousUsers.map((user) =>
                    user._id === id
                        ? { ...user, isActive: !currentStatus }
                        : user
                )
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to update account status."
            );
        }
    };

    // Open Edit Form
    const handleEditClick = (user) => {
        if (user.role === "admin") return;

        setEditingUser(user);
        setEditData({
            fullName: user.fullName,
            email: user.email
        });
        setEditError("");
    };

    // Close Edit Form
    const handleEditClose = () => {
        if (savingUser) return;

        setEditingUser(null);
        setEditData({
            fullName: "",
            email: ""
        });
        setEditError("");
    };

    // Save Edited User
    const handleEditSubmit = async (e) => {
        e.preventDefault();
        setEditError("");

        if (!editingUser || editingUser.role === "admin") return;

        if (!editData.fullName.trim() || !editData.email.trim()) {
            setEditError("Please enter both name and email address.");
            return;
        }

        try {
            setSavingUser(true);

            const response = await API.patch(
                `/admin/users/${editingUser._id}`,
                {
                    fullName: editData.fullName.trim(),
                    email: editData.email.trim()
                }
            );

            setUsers((previousUsers) =>
                previousUsers.map((user) =>
                    user._id === editingUser._id
                        ? { ...user, ...response.data.user }
                        : user
                )
            );

            setEditingUser(null);
            setEditData({
                fullName: "",
                email: ""
            });

            alert(
                response.data.message ||
                "User details updated successfully."
            );

        } catch (err) {
            setEditError(
                err.response?.data?.message ||
                "Unable to update user details."
            );
        } finally {
            setSavingUser(false);
        }
    };

    // Delete User
    const handleDeleteUser = async (user) => {
        if (user.role === "admin") return;

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${user.fullName}'s account?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingUserId(user._id);

            const response = await API.delete(
                `/admin/users/${user._id}`
            );

            setUsers((previousUsers) =>
                previousUsers.filter(
                    (existingUser) => existingUser._id !== user._id
                )
            );

            alert(
                response.data.message || "User deleted successfully."
            );

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete this user."
            );
        } finally {
            setDeletingUserId(null);
        }
    };

    // Create Instructor
    const handleInstructorSubmit = async (e) => {
        e.preventDefault();

        setFormError("");
        setFormMessage("");

        if (
            !instructorData.fullName.trim() ||
            !instructorData.email.trim() ||
            !instructorData.password
        ) {
            setFormError("Please fill all required fields.");
            return;
        }

        if (instructorData.password.length < 6) {
            setFormError(
                "Password must contain at least 6 characters."
            );
            return;
        }

        try {
            setCreatingInstructor(true);

            const response = await API.post(
                "/admin/instructors",
                instructorData
            );

            setFormMessage(
                response.data.message ||
                "Instructor created successfully."
            );

            setInstructorData({
                fullName: "",
                email: "",
                password: ""
            });

            await fetchUsers();

        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                "Unable to create instructor account."
            );
        } finally {
            setCreatingInstructor(false);
        }
    };

    // Search and Role Filter
    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.fullName.toLowerCase().includes(search.toLowerCase()) ||
            user.email.toLowerCase().includes(search.toLowerCase());

        const matchesRole =
            roleFilter === "all" || user.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    return (
        <div className="admin-main user-management-page">

            {/* HEADER */}
            <header className="admin-header">
                <div>
                    <h1>User Management</h1>
                    <p>View and manage LearnNext accounts.</p>
                </div>

                <button
                    onClick={() => navigate("/admin")}
                    className="um-back-button"
                >
                    <ArrowLeft size={16} />
                    Dashboard
                </button>
            </header>

            {/* INSTRUCTOR MANAGEMENT */}
            <section className="admin-section um-management-section">

                <div className="um-section-heading">
                    <div className="um-heading-icon">
                        <UserRoundPlus size={22} />
                    </div>

                    <div>
                        <h2>Instructor Management</h2>
                        <p>
                            Create and manage instructor accounts for LearnNext.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="um-add-button"
                        onClick={() => {
                            setShowInstructorForm(!showInstructorForm);
                            setFormError("");
                            setFormMessage("");
                        }}
                    >
                        {showInstructorForm ? (
                            <X size={17} />
                        ) : (
                            <UserPlus size={17} />
                        )}

                        {showInstructorForm
                            ? "Close Form"
                            : "Add Instructor"}
                    </button>
                </div>

                {showInstructorForm && (
                    <form
                        className="um-instructor-form"
                        onSubmit={handleInstructorSubmit}
                    >
                        <div className="um-form-heading">
                            <div className="um-form-icon">
                                <ShieldCheck size={21} />
                            </div>

                            <div>
                                <h3>Create Instructor Account</h3>
                                <p>
                                    Enter the details to register a new instructor.
                                </p>
                            </div>
                        </div>

                        <div className="um-form-grid">

                            <div className="um-field">
                                <label>Full Name</label>

                                <div className="um-input-wrapper">
                                    <User size={18} />
                                    <input
                                        type="text"
                                        placeholder="Enter instructor name"
                                        value={instructorData.fullName}
                                        onChange={(e) =>
                                            setInstructorData({
                                                ...instructorData,
                                                fullName: e.target.value
                                            })
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="um-field">
                                <label>Email Address</label>

                                <div className="um-input-wrapper">
                                    <Mail size={18} />
                                    <input
                                        type="email"
                                        placeholder="Enter instructor email"
                                        value={instructorData.email}
                                        onChange={(e) =>
                                            setInstructorData({
                                                ...instructorData,
                                                email: e.target.value
                                            })
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="um-field">
                                <label>Temporary Password</label>

                                <div className="um-input-wrapper">
                                    <LockKeyhole size={18} />
                                    <input
                                        type="password"
                                        placeholder="Minimum 6 characters"
                                        value={instructorData.password}
                                        onChange={(e) =>
                                            setInstructorData({
                                                ...instructorData,
                                                password: e.target.value
                                            })
                                        }
                                        minLength={6}
                                        required
                                    />
                                </div>
                            </div>

                        </div>

                        {formError && (
                            <div className="um-alert um-alert-error">
                                {formError}
                            </div>
                        )}

                        {formMessage && (
                            <div className="um-alert um-alert-success">
                                {formMessage}
                            </div>
                        )}

                        <div className="um-form-footer">
                            <p>
                                The instructor can use these credentials to log in.
                            </p>

                            <button
                                type="submit"
                                className="um-submit-button"
                                disabled={creatingInstructor}
                            >
                                {creatingInstructor
                                    ? "Creating Account..."
                                    : "Create Instructor"}
                            </button>
                        </div>
                    </form>
                )}

            </section>

            {/* PLATFORM USERS */}
            <section className="admin-section um-management-section um-platform-section">

                <div className="um-section-heading">
                    <div className="um-heading-icon">
                        <Users size={22} />
                    </div>

                    <div>
                        <h2>Platform Users</h2>
                        <p>
                            Search and manage registered LearnNext accounts.
                        </p>
                    </div>
                </div>

                {/* SEARCH AND FILTER */}
                <div className="user-toolbar">
                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="all">All Roles</option>
                        <option value="admin">Admin</option>
                        <option value="instructor">Instructor</option>
                        <option value="student">Student</option>
                    </select>
                </div>

                <div className="user-count">
                    <Users size={19} />
                    {filteredUsers.length} Users Found
                </div>

                {loading && <p>Loading users...</p>}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {!loading && !error && filteredUsers.length === 0 && (
                    <p>No users found.</p>
                )}

                {!loading && filteredUsers.length > 0 && (
                    <div className="user-table-wrapper">
                        <table className="user-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr key={user._id}>
                                        <td>{user.fullName}</td>
                                        <td>{user.email}</td>

                                        <td>
                                            <span className={`role-badge ${user.role}`}>
                                                {user.role}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${
                                                    user.isActive
                                                        ? "active"
                                                        : "inactive"
                                                }`}
                                            >
                                                {user.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        {/* ADMIN PROTECTION */}
                                        <td>
                                            <div className="user-action-buttons">

                                                {user.role !== "admin" ? (
                                                    <>
                                                        <button
                                                            className="edit-btn"
                                                            onClick={() =>
                                                                handleEditClick(user)
                                                            }
                                                            disabled={deletingUserId === user._id}
                                                        >
                                                            <Pencil size={15} />
                                                            Edit
                                                        </button>

                                                        <button
                                                            className={
                                                                user.isActive
                                                                    ? "deactivate-btn"
                                                                    : "activate-btn"
                                                            }
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    user._id,
                                                                    user.isActive
                                                                )
                                                            }
                                                            disabled={deletingUserId === user._id}
                                                        >
                                                            {user.isActive
                                                                ? "Deactivate"
                                                                : "Activate"}
                                                        </button>

                                                        <button
                                                            className="delete-btn"
                                                            onClick={() =>
                                                                handleDeleteUser(user)
                                                            }
                                                            disabled={deletingUserId === user._id}
                                                        >
                                                            <Trash2 size={15} />
                                                            {deletingUserId === user._id
                                                                ? "Deleting..."
                                                                : "Delete"}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="admin-protected-label">
                                                        Protected Account
                                                    </span>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </section>

            {/* EDIT USER MODAL */}
            {editingUser && (
                <div
                    className="um-edit-overlay"
                    onClick={handleEditClose}
                >
                    <div
                        className="um-edit-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="um-edit-modal-header">
                            <div>
                                <h2>Edit User Details</h2>
                                <p>
                                    Update the name and email address.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="um-edit-close"
                                onClick={handleEditClose}
                                disabled={savingUser}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit}>

                            <div className="um-field">
                                <label>Full Name</label>

                                <div className="um-input-wrapper">
                                    <User size={18} />

                                    <input
                                        type="text"
                                        placeholder="Enter full name"
                                        value={editData.fullName}
                                        onChange={(e) =>
                                            setEditData({
                                                ...editData,
                                                fullName: e.target.value
                                            })
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="um-field">
                                <label>Email Address</label>

                                <div className="um-input-wrapper">
                                    <Mail size={18} />

                                    <input
                                        type="email"
                                        placeholder="Enter email address"
                                        value={editData.email}
                                        onChange={(e) =>
                                            setEditData({
                                                ...editData,
                                                email: e.target.value
                                            })
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="um-edit-note">
                                <ShieldCheck size={17} />
                                Role and account status will remain unchanged.
                            </div>

                            {editError && (
                                <div className="um-alert um-alert-error">
                                    {editError}
                                </div>
                            )}

                            <div className="um-edit-modal-actions">
                                <button
                                    type="button"
                                    className="um-edit-cancel-button"
                                    onClick={handleEditClose}
                                    disabled={savingUser}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="um-edit-save-button"
                                    disabled={savingUser}
                                >
                                    {savingUser
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default UserManagement;
