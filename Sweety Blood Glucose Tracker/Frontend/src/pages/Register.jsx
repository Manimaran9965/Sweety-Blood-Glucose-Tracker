
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    HeartPulse,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ShieldCheck
} from "lucide-react";

import api from "../api/axios";
import "../styles/Login.css";

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        if (!name.trim()) {
            setError("Please enter your name.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password
            });

            alert("Registration successful! Please sign in.");

            navigate("/");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-banner">

                <div className="brand">
                    <span className="brand-icon">
                        <HeartPulse size={27} strokeWidth={2.2} />
                    </span>
                    <h1>Sweety.</h1>
                </div>

                <div className="banner-orb banner-orb-one" />
                <div className="banner-orb banner-orb-two" />

                <div className="banner-content">

                    <span className="banner-label">
                        BLOOD GLUCOSE TRACKER
                    </span>

                    <h2>
                        Start your journey towards better health.
                    </h2>

                    <p>
                        Create your account and start tracking
                        your daily blood glucose readings.
                    </p>

                    <div className="health-pulse" aria-hidden="true">
                        <span />
                    </div>

                </div>

                <div className="banner-footer">
                    <ShieldCheck size={20} />
                    <span>Your health. Your data.</span>
                </div>

            </div>

            <div className="login-section">

                <div className="login-form-wrapper">

                    <h2>Create account</h2>

                    <p className="login-subtitle">
                        Get started with Sweety today.
                    </p>

                    <form onSubmit={handleRegister}>

                        <div className="form-group">

                            <label htmlFor="name">Full name</label>

                            <div className="input-wrapper">
                                <User size={19} />

                                <input
                                    id="name"
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    autoComplete="name"
                                    maxLength={100}
                                    required
                                />
                            </div>

                        </div>

                        <div className="form-group">

                            <label htmlFor="email">Email address</label>

                            <div className="input-wrapper">
                                <Mail size={19} />

                                <input
                                    id="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    autoComplete="email"
                                    required
                                />
                            </div>

                        </div>

                        <div className="form-group">

                            <label htmlFor="password">Password</label>

                            <div className="input-wrapper">
                                <Lock size={19} />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />}
                                </button>

                            </div>

                        </div>

                        <div className="form-group">

                            <label htmlFor="confirmPassword">
                                Confirm password
                            </label>

                            <div className="input-wrapper">
                                <Lock size={19} />

                                <input
                                    id="confirmPassword"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                        </div>

                        {error && (
                            <div className="error-message" role="alert">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating account..."
                                : "Create account"}
                        </button>

                    </form>

                    <p className="register-text">
                        Already have an account?{" "}
                        <Link to="/">Sign in</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;
