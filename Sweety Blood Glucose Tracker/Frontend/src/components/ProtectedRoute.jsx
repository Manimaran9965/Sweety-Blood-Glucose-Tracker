import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";

function ProtectedRoute({ children }) {

    const [status, setStatus] = useState("loading");

    useEffect(() => {

        async function verifyToken() {

            const token = localStorage.getItem("token");

            if (!token) {
                setStatus("unauthorized");
                return;
            }

            try {
                await api.get("/auth/profile");
                setStatus("authorized");

            } catch (error) {

                if (error.response?.status === 401 ||
                    error.response?.status === 403) {

                    localStorage.removeItem("token");
                    setStatus("unauthorized");

                } else {
                    setStatus("error");
                }
            }
        }

        verifyToken();

    }, []);

    if (status === "loading") {
        return <p>Verifying your session...</p>;
    }

    if (status === "error") {
        return <p>Unable to verify session. Please refresh.</p>;
    }

    if (status === "unauthorized") {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;