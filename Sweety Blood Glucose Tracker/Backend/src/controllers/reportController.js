
const pool = require("../config/db");

async function getDailyReport(req, res) {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        // Validate date format
        if (
            typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            return res.status(400).json({
                message: "Please provide a valid date in YYYY-MM-DD format."
            });
        }

        const selectedDate = new Date(date + "T00:00:00Z");

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate.toISOString().slice(0, 10) !== date ||
            date.startsWith("0000")
        ) {
            return res.status(400).json({
                message: "Please provide a valid date."
            });
        }

        // Prevent future dates
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (date > today) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        // Retrieve readings for the selected date
        const result = await pool.query(
            `SELECT id, time_slot, glucose_value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY CASE time_slot
                 WHEN 'MORNING' THEN 1
                 WHEN 'AFTER_BREAKFAST' THEN 2
                 WHEN 'AFTER_LUNCH' THEN 3
                 WHEN 'AFTER_DINNER' THEN 4
             END`,
            [userId, date]
        );

        const readings = result.rows;
        const values = readings.map(
            reading => reading.glucose_value
        );

        // Calculate report statistics
        const count = values.length;

        const highest = count > 0
            ? Math.max(...values)
            : null;

        const lowest = count > 0
            ? Math.min(...values)
            : null;

        const average = count > 0
            ? Number(
                (values.reduce((sum, value) => sum + value, 0)
                / count).toFixed(1)
              )
            : null;

        return res.status(200).json({
            message: "Daily report retrieved successfully.",
            report: {
                date,
                highest,
                lowest,
                average,
                count,
                readings
            }
        });

    } catch (error) {
        console.error("Daily report error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}



async function getMTDReport(req, res) {
    try {
        const userId = req.user.id;
        const { date, start_date, end_date } = req.query;
        const rangeStart = start_date || (
            typeof date === "string" ? date.slice(0, 7) + "-01" : undefined
        );
        const rangeEnd = end_date || date;

        // Validate date format
        if (
            typeof rangeStart !== "string" ||
            typeof rangeEnd !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(rangeStart) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(rangeEnd)
        ) {
            return res.status(400).json({
                message: "Please provide valid start and end dates in YYYY-MM-DD format."
            });
        }

        const startDateValue = new Date(rangeStart + "T00:00:00Z");
        const endDateValue = new Date(rangeEnd + "T00:00:00Z");

        if (
            Number.isNaN(startDateValue.getTime()) ||
            Number.isNaN(endDateValue.getTime()) ||
            startDateValue.toISOString().slice(0, 10) !== rangeStart ||
            endDateValue.toISOString().slice(0, 10) !== rangeEnd ||
            rangeStart > rangeEnd
        ) {
            return res.status(400).json({
                message: "Please provide a valid date range."
            });
        }

        // Prevent future dates
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (rangeEnd > today) {
            return res.status(400).json({
                message: "End date cannot be in the future."
            });
        }

        // Calculate statistics using PostgreSQL
        const result = await pool.query(
            `SELECT
                MAX(glucose_value) AS highest,
                MIN(glucose_value) AS lowest,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*) AS count
             FROM readings
             WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3`,
            [userId, rangeStart, rangeEnd]
        );

        const stats = result.rows[0];

        return res.status(200).json({
            message: "Month-to-date report retrieved successfully.",
            report: {
                start_date: rangeStart,
                end_date: rangeEnd,
                highest: stats.highest,
                lowest: stats.lowest,
                average: stats.average === null
                    ? null
                    : Number(stats.average),
                count: Number(stats.count)
            }
        });

    } catch (error) {
        console.error("MTD report error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}




async function getMonthlyReport(req, res) {
    try {
        const userId = req.user.id;
        const { date, month } = req.query;
        const selectedMonth = month || date?.slice(0, 7);

        // Validate date format
        if (
            typeof selectedMonth !== "string" ||
            !/^\d{4}-\d{2}$/.test(selectedMonth)
        ) {
            return res.status(400).json({
                message: "Please provide a valid month in YYYY-MM format."
            });
        }

        const monthStart = new Date(selectedMonth + "-01T00:00:00Z");
        const nextMonth = new Date(monthStart);
        nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
        const monthEnd = new Date(nextMonth);
        monthEnd.setUTCDate(0);
        const startDate = monthStart.toISOString().slice(0, 10);
        const endDate = monthEnd.toISOString().slice(0, 10);

        if (
            Number.isNaN(monthStart.getTime()) ||
            monthStart.toISOString().slice(0, 7) !== selectedMonth ||
            selectedMonth.startsWith("0000")
        ) {
            return res.status(400).json({
                message: "Please provide a valid month."
            });
        }

        // Prevent future dates
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (startDate > today) {
            return res.status(400).json({
                message: "Month cannot be in the future."
            });
        }

        // Calculate selected month statistics
        const result = await pool.query(
            `SELECT
                MAX(glucose_value) AS highest,
                MIN(glucose_value) AS lowest,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*) AS count
             FROM readings
             WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3`,
            [userId, startDate, endDate]
        );

        const stats = result.rows[0];

        return res.status(200).json({
            message: "Monthly report retrieved successfully.",
            report: {
                start_date: startDate,
                end_date: endDate,
                highest: stats.highest,
                lowest: stats.lowest,
                average: stats.average === null
                    ? null
                    : Number(stats.average),
                count: Number(stats.count)
            }
        });

    } catch (error) {
        console.error("Monthly report error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

module.exports = {
    getDailyReport,
    getMTDReport,
    getMonthlyReport
};
