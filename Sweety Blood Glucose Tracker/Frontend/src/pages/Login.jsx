
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    HeartPulse,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ShieldCheck
} from "lucide-react";

import api from "../api/axios";
import "../styles/Login.css";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            localStorage.setItem("token", response.data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user || {})
            );
            sessionStorage.setItem("sweetyWelcomePending", "true");

            navigate("/dashboard", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to login. Please try again."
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
                        Better health starts with awareness.
                    </h2>

                    <p>
                        Track your blood glucose, understand
                        your trends and manage your daily readings.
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

                    <h2>Welcome back</h2>

                    <p className="login-subtitle">
                        Sign in to your Sweety account.
                    </p>

                    <form onSubmit={handleLogin}>

                        <div className="form-group">
                            <label htmlFor="email">
                                Email address
                            </label>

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
                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="input-wrapper">
                                <Lock size={19} />

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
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

                        {error && (
                            <div className="error-message" role="alert">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="success-message" role="status">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>

                    <p className="register-text">
                        Don't have an account?{" "}
                        <Link to="/register">Create account</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;
