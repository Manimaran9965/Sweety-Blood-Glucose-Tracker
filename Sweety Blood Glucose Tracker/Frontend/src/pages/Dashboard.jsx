
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [selectedDate, setSelectedDate] = useState(today);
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

                setReport(response.data.report);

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

            <aside className="sidebar">

                <div className="sidebar-brand">
                    <HeartPulse size={30} />
                    <h2>Sweety.</h2>
                </div>

                <nav className="sidebar-menu">

                    <button className="menu-item active">
                        <LayoutDashboard size={20} />
                        Dashboard
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate("/readings")}
                    >
                        <Droplets size={20} />
                        Readings
                    </button>

                    <button className="menu-item" disabled>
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

            <main className="dashboard-content">

                <header className="dashboard-header">

                    <h1>Welcome back!</h1>

                    <p>
                        Monitor and manage your blood glucose readings.
                    </p>

                </header>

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
                                }
                            }}
                        />

                    </div>

                    <button
                        className="add-reading-btn"
                        onClick={() => navigate("/readings")}
                    >
                        <Plus size={20} />
                        Add Reading
                    </button>

                </div>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                {loading ? (

                    <p role="status">Loading glucose data...</p>

                ) : !error && report ? (

                    <>

                        <div className="stats-grid">

                            <div className="stat-card">

                                <TrendingUp size={25} />

                                <p>Highest Glucose</p>

                                <h2>{report.highest ?? "--"}</h2>

                                <span>mg/dL</span>

                            </div>

                            <div className="stat-card">

                                <TrendingDown size={25} />

                                <p>Lowest Glucose</p>

                                <h2>{report.lowest ?? "--"}</h2>

                                <span>mg/dL</span>

                            </div>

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

                            <div className="stat-card">

                                <ClipboardList size={25} />

                                <p>Total Readings</p>

                                <h2>{report.count ?? 0}</h2>

                                <span>Readings</span>

                            </div>

                        </div>

                        <div className="overview-card">

                            <h2>Daily Glucose Overview</h2>

                            {report.count > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={320}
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
