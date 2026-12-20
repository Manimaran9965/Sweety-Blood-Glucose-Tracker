
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    HeartPulse,
    LayoutDashboard,
    Droplets,
    ChartNoAxesCombined,
    LogOut,
    Plus,
    Pencil,
    Trash2,
    CalendarDays,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import api from "../api/axios";

import "../styles/Dashboard.css";
import "../styles/ReadingHistory.css";

const slotLabels = {
    MORNING: "Morning (fasting)",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner"
};

function ReadingHistory() {

    const navigate = useNavigate();

    const [readings, setReadings] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    useEffect(() => {

        const controller = new AbortController();

        async function fetchReadings() {

            try {

                const response = await api.get("/readings", {
                    signal: controller.signal
                });

                setReadings(response.data.readings);

            } catch (error) {

                if (controller.signal.aborted) return;

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/", { replace: true });
                    return;
                }

                setError(
                    error.response?.data?.message ||
                    "Unable to load readings."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchReadings();

        return () => controller.abort();

    }, [navigate]);

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) return;

        setDeletingId(id);
        setError("");
        setSuccess("");

        try {

            await api.delete(`/readings/${id}`);

            setReadings((previous) =>
                previous.filter((reading) => reading.id !== id)
            );
            const remainingCount = filteredReadings.length - 1;
            const lastPage = Math.max(
                1,
                Math.ceil(remainingCount / pageSize)
            );
            setCurrentPage((page) => Math.min(page, lastPage));

            setSuccess("Reading deleted successfully.");

        } catch (error) {

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                navigate("/", { replace: true });
                return;
            }

            setError(
                error.response?.data?.message ||
                "Unable to delete reading."
            );

        } finally {
            setDeletingId(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/", { replace: true });
    };

    const filteredReadings = selectedDate
        ? readings.filter(
            (reading) => reading.reading_date === selectedDate
        )
        : readings;
    const totalPages = Math.max(
        1,
        Math.ceil(filteredReadings.length / pageSize)
    );
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const pageStart = (safeCurrentPage - 1) * pageSize;
    const paginatedReadings = filteredReadings.slice(
        pageStart,
        pageStart + pageSize
    );

    const formatDate = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    };

    return (

        <div className="dashboard-container">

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

                    <button className="menu-item active">
                        <Droplets size={20} />
                        Readings
                    </button>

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

            <main className="dashboard-content">

                <header className="dashboard-header">

                    <h1>Glucose readings</h1>

                    <p>
                        View and manage your measurement history.
                    </p>

                </header>

                <div className="history-toolbar">

                    <div className="history-filter">

                        <CalendarDays size={19} />

                        <input
                            type="date"
                            aria-label="Filter readings by date"
                            value={selectedDate}
                            onChange={(e) => {
                                setSelectedDate(e.target.value);
                                setCurrentPage(1);
                            }}
                        />

                        <button
                            className="clear-filter"
                            onClick={() => {
                                setSelectedDate("");
                                setCurrentPage(1);
                            }}
                        >
                            All dates
                        </button>

                    </div>

                    <button
                        className="add-reading-btn"
                        onClick={() => navigate("/readings/add")}
                    >
                        <Plus size={20} />
                        Add reading
                    </button>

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

                <div className="history-card">

                    <div className="history-card-header">

                        <h2>Reading history</h2>

                        <span>
                            {filteredReadings.length} records
                        </span>

                    </div>

                    {loading ? (

                        <div className="history-empty">
                            Loading readings...
                        </div>

                    ) : filteredReadings.length === 0 ? (

                        <div className="history-empty">

                            <Droplets size={45} />

                            <h3>No readings found</h3>

                            <p>
                                Add a reading or select another date.
                            </p>

                        </div>

                    ) : (

                        <div className="history-table-wrapper">

                            <table className="history-table">

                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Time slot</th>
                                        <th>Glucose level</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {paginatedReadings.map((reading) => (

                                        <tr key={reading.id}>

                                            <td>
                                                {formatDate(
                                                    reading.reading_date
                                                )}
                                            </td>

                                            <td>
                                                {slotLabels[reading.time_slot]}
                                            </td>

                                            <td>
                                                <strong className="glucose-value">
                                                    {reading.glucose_value}
                                                </strong>

                                                <span className="glucose-unit">
                                                    {" "}mg/dL
                                                </span>
                                            </td>

                                            <td>

                                                <div className="table-actions">

                                                    <button
                                                        className="edit-button"
                                                        title="Edit reading"
                                                        aria-label="Edit reading"
                                                        onClick={() =>
                                                            navigate(
                                                                `/readings/edit/${reading.id}`
                                                            )
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        title="Delete reading"
                                                        aria-label="Delete reading"
                                                        disabled={deletingId !== null}
                                                        onClick={() =>
                                                            handleDelete(reading.id)
                                                        }
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                    {filteredReadings.length > 0 && (
                        <nav className="pagination" aria-label="Reading history pagination">
                            <label className="pagination-page-size">
                                Rows
                                <select
                                    value={pageSize}
                                    onChange={(event) => {
                                        setPageSize(Number(event.target.value));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="10">10</option>
                                    <option value="15">15</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                </select>
                            </label>

                            <button
                                type="button"
                                className="pagination-button"
                                aria-label="Previous page"
                                disabled={safeCurrentPage === 1}
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.max(1, page - 1)
                                    )
                                }
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    className={`pagination-page ${
                                        page === safeCurrentPage ? "active" : ""
                                    }`}
                                    aria-current={
                                        page === safeCurrentPage
                                            ? "page"
                                            : undefined
                                    }
                                    onClick={() => setCurrentPage(page)}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                className="pagination-button"
                                aria-label="Next page"
                                disabled={safeCurrentPage === totalPages}
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.min(totalPages, page + 1)
                                    )
                                }
                            >
                                <ChevronRight size={18} />
                            </button>

                            <span className="pagination-summary">
                                {pageStart + 1}–
                                {Math.min(
                                    pageStart + pageSize,
                                    filteredReadings.length
                                )}{" "}
                                of {filteredReadings.length}
                            </span>
                        </nav>
                    )}

                </div>

            </main>

        </div>
    );
}

export default ReadingHistory;
