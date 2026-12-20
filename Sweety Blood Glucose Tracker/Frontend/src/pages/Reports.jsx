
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
    CalendarDays,
    Sunrise,
    Coffee,
    Sun,
    Moon
} from "lucide-react";

import api from "../api/axios";

import "../styles/Dashboard.css";
import "../styles/Reports.css";

const reportTypes = [
    { value: "daily", label: "Daily" },
    { value: "mtd", label: "Month-to-Date" },
    { value: "monthly", label: "Monthly" }
];

const timeSlots = [
    {
        value: "MORNING",
        label: "Morning (fasting)",
        icon: Sunrise
    },
    {
        value: "AFTER_BREAKFAST",
        label: "After breakfast",
        icon: Coffee
    },
    {
        value: "AFTER_LUNCH",
        label: "After lunch",
        icon: Sun
    },
    {
        value: "AFTER_DINNER",
        label: "After dinner",
        icon: Moon
    }
];

function Reports() {

    const navigate = useNavigate();

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [reportType, setReportType] = useState("daily");
    const [selectedDate, setSelectedDate] = useState(today);
    const [mtdStartDate, setMtdStartDate] = useState(
        today.slice(0, 7) + "-01"
    );
    const [mtdEndDate, setMtdEndDate] = useState(today);
    const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch report from backend

    useEffect(() => {

        const controller = new AbortController();

        async function fetchReport() {

            setLoading(true);
            setError("");
            setReport(null);

            try {

                const params = reportType === "daily"
                    ? { date: selectedDate }
                    : reportType === "mtd"
                        ? { start_date: mtdStartDate, end_date: mtdEndDate }
                        : { month: selectedMonth };

                const response = await api.get(
                    `/reports/${reportType}`,
                    {
                        params,
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setReport(response.data.report);
                }

            } catch (error) {

                if (controller.signal.aborted) return;

                if (error.response?.status === 401) {

                    localStorage.removeItem("token");

                    navigate("/", { replace: true });

                    return;
                }

                setError(
                    error.response?.data?.message ||
                    "Unable to load report."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchReport();

        return () => controller.abort();

    }, [
        reportType,
        selectedDate,
        mtdStartDate,
        mtdEndDate,
        selectedMonth,
        navigate
    ]);

    const handleLogout = () => {

        localStorage.removeItem("token");

        navigate("/", { replace: true });
    };

    const formatDate = (date) => {

        if (!date) return "";

        return new Date(
            `${date.slice(0, 10)}T00:00:00`
        ).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const reportTitle = {
        daily: "Daily glucose report",
        mtd: "Month-to-date glucose report",
        monthly: "Monthly glucose report"
    };

    const reportDescription = {
        daily: "Measurements recorded on the selected date.",
        mtd: "Measurements recorded between the selected start and end dates.",
        monthly: "Measurements recorded during the complete selected month."
    };

    const stats = [
        {
            label: "Highest Glucose",
            value: report?.highest ?? "--",
            unit: "mg/dL",
            icon: TrendingUp
        },
        {
            label: "Lowest Glucose",
            value: report?.lowest ?? "--",
            unit: "mg/dL",
            icon: TrendingDown
        },
        {
            label: "Average Glucose",
            value: report?.average == null
                ? "--"
                : Number(report.average).toFixed(1),
            unit: "mg/dL",
            icon: Activity
        },
        {
            label: "Total Readings",
            value: report?.count ?? 0,
            unit: "Readings",
            icon: ClipboardList
        }
    ];

    return (

        <div className="dashboard-container">

            {/* Sidebar */}

            <aside className="sidebar">

                <div className="sidebar-brand">
                    <HeartPulse size={30} />
                    <h2>Sweety.</h2>
                </div>

                <nav className="sidebar-menu">

                    <button
                        className="menu-item"
                        onClick={() => navigate("/dashboard")}
                    >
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

                    <button className="menu-item active">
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

            {/* Main Content */}

            <main className="dashboard-content reports-main">

                <header className="dashboard-header">

                    <h1>Glucose reports</h1>

                    <p>
                        Understand your blood glucose trends over time.
                    </p>

                </header>

                {/* Report Type and Date */}

                <section className="reports-filter-card">

                    <div className="reports-tabs">

                        {reportTypes.map((type) => (

                            <button
                                key={type.value}
                                type="button"
                                aria-pressed={reportType === type.value}
                                className={
                                    `report-tab ${
                                        reportType === type.value
                                            ? "active"
                                            : ""
                                    }`
                                }
                                onClick={() =>
                                    setReportType(type.value)
                                }
                            >
                                {type.label}
                            </button>

                        ))}

                    </div>

                    {reportType === "daily" && (
                        <div className="report-date-filter">
                            <label htmlFor="report-date">
                                <CalendarDays size={18} />
                                Select date
                            </label>
                            <input
                                id="report-date"
                                type="date"
                                value={selectedDate}
                                max={today}
                                onChange={(e) => {
                                    if (e.target.value && e.target.value <= today) {
                                        setSelectedDate(e.target.value);
                                    }
                                }}
                            />
                        </div>
                    )}

                    {reportType === "mtd" && (
                        <div className="report-date-range">
                            <label htmlFor="mtd-start-date">
                                From
                                <input
                                    id="mtd-start-date"
                                    type="date"
                                    value={mtdStartDate}
                                    max={mtdEndDate || today}
                                    onChange={(e) => setMtdStartDate(e.target.value)}
                                />
                            </label>
                            <label htmlFor="mtd-end-date">
                                To
                                <input
                                    id="mtd-end-date"
                                    type="date"
                                    value={mtdEndDate}
                                    min={mtdStartDate}
                                    max={today}
                                    onChange={(e) => setMtdEndDate(e.target.value)}
                                />
                            </label>
                        </div>
                    )}

                    {reportType === "monthly" && (
                        <div className="report-date-filter">
                            <label htmlFor="report-month">
                                <CalendarDays size={18} />
                                Select month
                            </label>
                            <input
                                id="report-month"
                                type="month"
                                value={selectedMonth}
                                max={today.slice(0, 7)}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        setSelectedMonth(e.target.value);
                                    }
                                }}
                            />
                        </div>
                    )}

                </section>

                {/* Report Heading */}

                <div className="report-section-heading">

                    <div>

                        <h2>{reportTitle[reportType]}</h2>

                        <p>{reportDescription[reportType]}</p>

                    </div>

                    {report && !loading && !error && (

                        <div className="report-period">

                            <CalendarDays size={17} />

                            {reportType === "daily"
                                ? formatDate(report.date)
                                : `${formatDate(report.start_date)} – ${formatDate(report.end_date)}`}

                        </div>

                    )}

                </div>

                {/* Error State */}

                {error && (

                    <div className="error-message" role="alert">
                        {error}
                    </div>

                )}

                {/* Loading State */}

                {loading ? (

                    <div className="report-empty" role="status">
                        Loading report...
                    </div>

                ) : !error && report ? (

                    <>

                        {/* Statistics */}

                        <div className="stats-grid">

                            {stats.map((stat) => {

                                const Icon = stat.icon;

                                return (

                                    <div
                                        className="stat-card"
                                        key={stat.label}
                                    >

                                        <Icon size={25} />

                                        <p>{stat.label}</p>

                                        <h2>{stat.value}</h2>

                                        <span>{stat.unit}</span>

                                    </div>

                                );
                            })}

                        </div>

                        {/* Daily Measurements */}

                        {reportType === "daily" ? (

                            <section className="report-detail-card">

                                <div className="report-card-heading">

                                    <h2>Daily measurements</h2>

                                    <p>
                                        {report.count} of 4 readings recorded
                                    </p>

                                </div>

                                <div className="report-slot-list">

                                    {timeSlots.map((slot) => {

                                        const Icon = slot.icon;

                                        const reading =
                                            report.readings?.find(
                                                (item) =>
                                                    item.time_slot === slot.value
                                            );

                                        return (

                                            <div
                                                className="report-slot-row"
                                                key={slot.value}
                                            >

                                                <div className="report-slot-icon">
                                                    <Icon size={23} />
                                                </div>

                                                <div className="report-slot-info">

                                                    <h3>{slot.label}</h3>

                                                    <p>
                                                        {reading
                                                            ? "Recorded"
                                                            : "Not recorded"}
                                                    </p>

                                                </div>

                                                <div className="report-slot-value">

                                                    <strong>
                                                        {reading
                                                            ? reading.glucose_value
                                                            : "--"}
                                                    </strong>

                                                    <span>mg/dL</span>

                                                </div>

                                            </div>

                                        );
                                    })}

                                </div>

                            </section>

                        ) : (

                            /* MTD and Monthly Summary */

                            <section className="report-detail-card">

                                <div className="report-card-heading">

                                    <h2>Period summary</h2>

                                    <p>
                                        Glucose measurements for the reporting period.
                                    </p>

                                </div>

                                {report.count === 0 ? (

                                    <div className="report-empty">

                                        <Droplets size={40} />

                                        <h3>No readings found</h3>

                                        <p>
                                            No measurements were recorded during this period.
                                        </p>

                                    </div>

                                ) : (

                                    <div className="report-summary-list">

                                        <div>
                                            <span>Start date</span>
                                            <strong>
                                                {formatDate(report.start_date)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>End date</span>
                                            <strong>
                                                {formatDate(report.end_date)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Highest glucose</span>
                                            <strong>
                                                {report.highest} mg/dL
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Lowest glucose</span>
                                            <strong>
                                                {report.lowest} mg/dL
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Average glucose</span>
                                            <strong>
                                                {Number(report.average).toFixed(1)} mg/dL
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Total readings</span>
                                            <strong>{report.count}</strong>
                                        </div>

                                    </div>

                                )}

                            </section>

                        )}

                    </>

                ) : null}

            </main>

        </div>
    );
}

export default Reports;
