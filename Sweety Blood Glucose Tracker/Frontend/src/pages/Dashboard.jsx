
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
    HeartPulse,
    LayoutDashboard,
    Droplets,
    ChartNoAxesCombined,
    LogOut,
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    Plus
} from "lucide-react";

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import api from "../api/axios";
import "../styles/Dashboard.css";

const slotLabels = {
    MORNING: "Morning (fasting)",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner"
};

function Dashboard() {

    const navigate = useNavigate();
    const location = useLocation();
    const [user] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "{}");
        } catch {
            return {};
        }
    });
    const [showWelcomeAnimation, setShowWelcomeAnimation] = useState(
        () => sessionStorage.getItem("sweetyWelcomePending") === "true"
    );
    const userName = user?.name?.trim() || "there";

    useEffect(() => {
        if (!showWelcomeAnimation) return;

        sessionStorage.removeItem("sweetyWelcomePending");
        const timer = window.setTimeout(
            () => setShowWelcomeAnimation(false),
            2600
        );

        return () => window.clearTimeout(timer);
    }, [showWelcomeAnimation]);

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [selectedDate, setSelectedDate] = useState(
        location.state?.selectedDate || today
    );

    const [success, setSuccess] = useState(
        location.state?.message || ""
    );

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        async function fetchDashboardData() {

            setLoading(true);
            setError("");
            setReport(null);

            try {

                const response = await api.get(
                    "/reports/daily",
                    {
                        params: {
                            date: selectedDate
                        },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setReport(response.data.report);
                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                if (error.response?.status === 401) {

                    localStorage.removeItem("token");

                    navigate("/", { replace: true });

                    return;
                }

                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard data."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchDashboardData();

        return () => controller.abort();

    }, [selectedDate, navigate]);

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        sessionStorage.removeItem("sweetyWelcomePending");

        navigate("/", { replace: true });
    };

    const chartData = Object.entries(slotLabels).map(
        ([slot, label]) => ({
            time: label,
            glucose: report?.readings?.find(
                (reading) => reading.time_slot === slot
            )?.glucose_value ?? null
        })
    );

    return (

        <div className="dashboard-container">

            {showWelcomeAnimation && (
                <div className="welcome-animation" role="status" aria-live="polite">
                    <div className="welcome-animation-card">
                        <HeartPulse size={34} />
                        <span>Welcome back</span>
                        <strong>{userName}</strong>
                    </div>
                </div>
            )}

            {/* Sidebar */}

            <aside className="sidebar">

                <div className="sidebar-brand">

                    <HeartPulse size={30} />

                    <h2>Sweety.</h2>

                </div>

                <nav className="sidebar-menu">

    {/* Dashboard */}
    <button
        className="menu-item active"
        onClick={() => navigate("/dashboard")}
    >
        <LayoutDashboard size={20} />
        Dashboard
    </button>

    {/* Readings */}
    <button
        className="menu-item"
        onClick={() => navigate("/readings")}
    >
        <Droplets size={20} />
        Readings
    </button>

    {/* Reports */}
    <button
        className="menu-item"
        onClick={() => navigate("/reports")}
    >
        <ChartNoAxesCombined size={20} />
        Reports
    </button>

</nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >

                    <LogOut size={20} />

                    Logout

                </button>

            </aside>

            {/* Main Dashboard */}

            <main className="dashboard-content">

                <header className="dashboard-header">

                    <h1>Welcome back, {userName}!</h1>

                    <p>
                        Monitor and manage your blood glucose readings.
                    </p>

                </header>

                {/* Success Message */}

                {success && (

                    <div
                        className="dashboard-success-message"
                        role="status"
                    >

                        <span>{success}</span>

                        <button
                            type="button"
                            aria-label="Dismiss success message"
                            onClick={() => setSuccess("")}
                        >
                            ×
                        </button>

                    </div>

                )}

                {/* Dashboard Toolbar */}

                <div className="dashboard-toolbar">

                    <div className="dashboard-date">

                        <label htmlFor="dashboard-date">
                            Select date
                        </label>

                        <input
                            id="dashboard-date"
                            type="date"
                            value={selectedDate}
                            max={today}
                            required
                            onChange={(e) => {

                                if (
                                    e.target.value &&
                                    e.target.value <= today
                                ) {

                                    setSelectedDate(e.target.value);
                                    setSuccess("");

                                }
                            }}
                        />

                    </div>

                    {/* Open Add Reading Form */}

                    <button
                        className="add-reading-btn"
                        onClick={() => navigate("/readings/add")}
                    >

                        <Plus size={20} />

                        Add Reading

                    </button>

                </div>

                {/* Error Message */}

                {error && (

                    <div className="error-message" role="alert">

                        {error}

                    </div>

                )}

                {/* Loading State */}

                {loading ? (

                    <p role="status">
                        Loading glucose data...
                    </p>

                ) : !error && report ? (

                    <>

                        {/* Statistics Cards */}

                        <div className="stats-grid">

                            {/* Highest Glucose */}

                            <div className="stat-card">

                                <TrendingUp size={25} />

                                <p>Highest Glucose</p>

                                <h2>
                                    {report.highest ?? "--"}
                                </h2>

                                <span>mg/dL</span>

                            </div>

                            {/* Lowest Glucose */}

                            <div className="stat-card">

                                <TrendingDown size={25} />

                                <p>Lowest Glucose</p>

                                <h2>
                                    {report.lowest ?? "--"}
                                </h2>

                                <span>mg/dL</span>

                            </div>

                            {/* Average Glucose */}

                            <div className="stat-card">

                                <Activity size={25} />

                                <p>Average Glucose</p>

                                <h2>
                                    {report.average == null
                                        ? "--"
                                        : Number(report.average).toFixed(1)}
                                </h2>

                                <span>mg/dL</span>

                            </div>

                            {/* Total Readings */}

                            <div className="stat-card">

                                <ClipboardList size={25} />

                                <p>Total Readings</p>

                                <h2>
                                    {report.count ?? 0}
                                </h2>

                                <span>Readings</span>

                            </div>

                        </div>

                        {/* Glucose Chart */}

                        <div className="overview-card">

                            <h2>Daily Glucose Overview</h2>

                            {report.count > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <AreaChart
                                        data={chartData}
                                        margin={{
                                            top: 15,
                                            right: 20,
                                            bottom: 20,
                                            left: 0
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="time"
                                            tick={{ fontSize: 11 }}
                                            interval={0}
                                        />

                                        <YAxis
                                            domain={[0, "auto"]}
                                            unit=" mg/dL"
                                            width={90}
                                        />

                                        <Tooltip
                                            formatter={(value) => [
                                                `${value} mg/dL`,
                                                "Glucose"
                                            ]}
                                        />

                                        <Area
                                            type="linear"
                                            dataKey="glucose"
                                            stroke="#0f766e"
                                            fill="#ccfbf1"
                                            strokeWidth={3}
                                            dot={{ r: 5 }}
                                            connectNulls={false}
                                        />

                                    </AreaChart>

                                </ResponsiveContainer>

                            ) : (

                                <div className="empty-glucose">

                                    <Droplets size={45} />

                                    <h3>No readings found</h3>

                                    <p>
                                        Add a glucose reading for this date.
                                    </p>

                                    <button
                                        className="add-reading-btn"
                                        onClick={() =>
                                            navigate("/readings/add")
                                        }
                                    >

                                        <Plus size={18} />

                                        Add Reading

                                    </button>

                                </div>

                            )}

                        </div>

                    </>

                ) : null}

            </main>

        </div>

    );
}

export default Dashboard;
