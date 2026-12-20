
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    HeartPulse,
    LayoutDashboard,
    Droplets,
    ChartNoAxesCombined,
    LogOut,
    Sunrise,
    Coffee,
    Sun,
    Moon,
    Check,
    CheckCircle2,
    ShieldCheck,
    ChevronRight,
    Pencil
} from "lucide-react";

import api from "../api/axios";

import "../styles/Dashboard.css";
import "../styles/Readings.css";

const timeSlots = [
    {
        value: "MORNING",
        label: "Morning",
        description: "Fasting",
        icon: Sunrise
    },
    {
        value: "AFTER_BREAKFAST",
        label: "Breakfast",
        description: "After meal",
        icon: Coffee
    },
    {
        value: "AFTER_LUNCH",
        label: "Lunch",
        description: "After meal",
        icon: Sun
    },
    {
        value: "AFTER_DINNER",
        label: "Dinner",
        description: "After meal",
        icon: Moon
    }
];

function Readings() {

    const navigate = useNavigate();

    // Get reading ID from URL
    const { id } = useParams();

    // Identify Add or Edit mode
    const isEdit = Boolean(id);

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [date, setDate] = useState(today);
    const [timeSlot, setTimeSlot] = useState("");
    const [glucose, setGlucose] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEdit);
    const [fetchFailed, setFetchFailed] = useState(false);

    // Fetch existing reading when opening Edit page

    useEffect(() => {

        const controller = new AbortController();

        queueMicrotask(() => {
            setError("");
            setFetchFailed(false);
        });

        if (!isEdit) {

            queueMicrotask(() => {
                setDate(today);
                setTimeSlot("");
                setGlucose("");
                setFetching(false);
            });

            return;
        }

        const fetchReading = async () => {

            setFetching(true);

            try {

                const response = await api.get("/readings", {
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                const reading = response.data.readings.find(
                    (item) => String(item.id) === String(id)
                );

                if (!reading) {

                    setError("Reading not found.");
                    setFetchFailed(true);

                    return;
                }

                // Populate existing reading details

                setDate(reading.reading_date);
                setTimeSlot(reading.time_slot);
                setGlucose(String(reading.glucose_value));

            } catch (error) {

                if (controller.signal.aborted) return;

                if (error.response?.status === 401) {

                    localStorage.removeItem("token");

                    navigate("/", { replace: true });

                    return;
                }

                setFetchFailed(true);

                setError(
                    error.response?.data?.message ||
                    "Unable to load reading details."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setFetching(false);
                }
            }
        };

        fetchReading();

        return () => controller.abort();

    }, [id, isEdit, today, navigate]);

    // Logout

    const handleLogout = () => {

        localStorage.removeItem("token");

        navigate("/", { replace: true });
    };

    // Add or Update reading

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        if (loading || fetching || fetchFailed) return;

        if (!date || !timeSlot || glucose === "") {

            setError("Please complete all fields.");

            return;
        }

        if (date > today) {

            setError("Future dates are not allowed.");

            return;
        }

        const glucoseValue = Number(glucose);

        if (
            !Number.isInteger(glucoseValue) ||
            glucoseValue < 40 ||
            glucoseValue > 600
        ) {

            setError(
                "Enter a whole number between 40 and 600 mg/dL."
            );

            return;
        }

        const readingData = {

            reading_date: date,
            time_slot: timeSlot,
            glucose_value: glucoseValue

        };

        setLoading(true);

        try {

            if (isEdit) {

                // Update existing reading

                await api.put(
                    `/readings/${id}`,
                    readingData
                );

            } else {

                // Add new reading

                await api.post(
                    "/readings",
                    readingData
                );

            }

            // Redirect to dashboard after success

            navigate("/dashboard", {

                replace: true,

                state: {

                    selectedDate: date,

                    message: isEdit
                        ? "Reading updated successfully."
                        : "Reading added successfully."

                }

            });

        } catch (error) {

            if (error.response?.status === 401) {

                localStorage.removeItem("token");

                navigate("/", { replace: true });

                return;
            }

            setError(

                error.response?.data?.message ||

                "Unable to save reading. Please try again."

            );

        } finally {

            setLoading(false);

        }
    };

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
                        className="menu-item active"
                        onClick={() => navigate("/readings")}
                    >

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

            {/* Main Content */}

            <main className="dashboard-content reading-main">

                {/* Breadcrumb */}

                <div className="reading-breadcrumb">

                    <button
                        onClick={() => navigate("/dashboard")}
                    >
                        Dashboard
                    </button>

                    <ChevronRight size={15} />

                    <button
                        onClick={() => navigate("/readings")}
                    >
                        Readings
                    </button>

                    <ChevronRight size={15} />

                    <strong>

                        {isEdit
                            ? "Edit reading"
                            : "New reading"}

                    </strong>

                </div>

                {/* Page Header */}

                <header className="reading-page-header">

                    <h1>

                        {isEdit
                            ? "Edit glucose reading"
                            : "Add glucose reading"}

                    </h1>

                    <p>

                        {isEdit
                            ? "Update your previously recorded measurement."
                            : "Keep track of your daily glucose levels."}

                    </p>

                </header>

                {/* Reading Form Card */}

                <div className="reading-form-card">

                    <div className="reading-card-header">

                        <div className="reading-header-icon">

                            {isEdit
                                ? <Pencil size={26} />
                                : <Droplets size={26} />}

                        </div>

                        <div>

                            <h2>

                                {isEdit
                                    ? "Update reading details"
                                    : "Reading details"}

                            </h2>

                            <p>Enter your measurement below.</p>

                        </div>

                    </div>

                    {fetching ? (

                        <p role="status">
                            Loading reading details...
                        </p>

                    ) : fetchFailed ? (

                        <>

                            <div
                                className="error-message"
                                role="alert"
                            >
                                {error}
                            </div>

                            <button
                                className="cancel-reading-button"
                                onClick={() => navigate("/readings")}
                            >
                                Back to readings
                            </button>

                        </>

                    ) : (

                        <form onSubmit={handleSubmit}>

                            <fieldset
                                className="reading-fields"
                                disabled={loading}
                            >

                                {/* Reading Date */}

                                <div className="reading-field">

                                    <label htmlFor="reading-date">
                                        Reading date
                                    </label>

                                    <input
                                        id="reading-date"
                                        className="reading-input"
                                        type="date"
                                        value={date}
                                        max={today}
                                        onChange={(e) =>
                                            setDate(e.target.value)
                                        }
                                        required
                                    />

                                </div>

                                {/* Measurement Time */}

                                <div className="reading-field">

                                    <span
                                        className="reading-label"
                                        id="measurement-label"
                                    >
                                        Measurement time
                                    </span>

                                    <div
                                        className="time-slot-grid"
                                        role="group"
                                        aria-labelledby="measurement-label"
                                    >

                                        {timeSlots.map((slot) => {

                                            const Icon = slot.icon;

                                            return (

                                                <button
                                                    key={slot.value}
                                                    type="button"
                                                    aria-pressed={
                                                        timeSlot === slot.value
                                                    }
                                                    className={
                                                        `slot-button ${
                                                            timeSlot === slot.value
                                                                ? "selected"
                                                                : ""
                                                        }`
                                                    }
                                                    onClick={() =>
                                                        setTimeSlot(slot.value)
                                                    }
                                                >

                                                    <div className="slot-top">

                                                        <Icon size={23} />

                                                        {timeSlot === slot.value && (

                                                            <CheckCircle2 size={18} />

                                                        )}

                                                    </div>

                                                    <strong>
                                                        {slot.label}
                                                    </strong>

                                                    <small>
                                                        {slot.description}
                                                    </small>

                                                </button>

                                            );
                                        })}

                                    </div>

                                </div>

                                {/* Glucose Value */}

                                <div className="reading-field">

                                    <label htmlFor="glucose">

                                        Blood glucose level

                                    </label>

                                    <div className="glucose-input-wrapper">

                                        <input
                                            id="glucose"
                                            type="number"
                                            placeholder="0"
                                            min="40"
                                            max="600"
                                            step="1"
                                            value={glucose}
                                            onChange={(e) =>
                                                setGlucose(e.target.value)
                                            }
                                            required
                                        />

                                        <span>mg/dL</span>

                                    </div>

                                    <small className="input-hint">

                                        Accepted input range: 40–600 mg/dL

                                    </small>

                                </div>

                                {/* Error Message */}

                                {error && (

                                    <div
                                        className="error-message"
                                        role="alert"
                                    >

                                        {error}

                                    </div>

                                )}

                                {/* Action Buttons */}

                                <div className="reading-actions">

                                    <button
                                        type="button"
                                        className="cancel-reading-button"
                                        onClick={() =>
                                            navigate(
                                                isEdit
                                                    ? "/readings"
                                                    : "/dashboard"
                                            )
                                        }
                                    >

                                        Cancel

                                    </button>

                                    <button
                                        type="submit"
                                        className="save-reading-button"
                                        disabled={loading}
                                    >

                                        <Check size={19} />

                                        {loading
                                            ? "Saving..."
                                            : isEdit
                                                ? "Update reading"
                                                : "Save reading"}

                                    </button>

                                </div>

                            </fieldset>

                        </form>

                    )}

                </div>

                {/* Privacy Message */}

                <div className="reading-privacy">

                    <ShieldCheck size={18} />

                    <span>

                        Your readings are private to your account.

                    </span>

                </div>

            </main>

        </div>

    );
}

export default Readings;
