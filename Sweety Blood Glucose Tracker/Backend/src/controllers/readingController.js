
const pool = require("../config/db");

const slots = {
    MORNING: "Morning (fasting)",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner"
};


// ADD GLUCOSE READING
async function addReading(req, res) {
    try {
        const userId = req.user.id;

        const {
            reading_date,
            time_slot,
            glucose_value
        } = req.body || {};

        // 1. Glucose value is required
        if (
            glucose_value === undefined ||
            glucose_value === null ||
            glucose_value === ""
        ) {
            return res.status(400).json({
                message: "Please enter a glucose value."
            });
        }

        // 2. Validate whole number and range
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Value must be a whole number between 40 and 600 mg/dl."
            });
        }

        // Validate time slot
        if (
            typeof time_slot !== "string" ||
            !Object.hasOwn(slots, time_slot)
        ) {
            return res.status(400).json({
                message: "Please select a valid time slot."
            });
        }

        // Validate date format
        if (
            typeof reading_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
        ) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const selectedDate = new Date(
            reading_date + "T00:00:00Z"
        );

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate.toISOString().slice(0, 10) !== reading_date ||
            reading_date.startsWith("0000")
        ) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        // 3. Date cannot be in the future
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (reading_date > today) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        // Get existing readings for this patient
        const existing = await pool.query(
            `SELECT time_slot FROM readings
             WHERE user_id = $1
             AND reading_date = $2`,
            [userId, reading_date]
        );

        // 4. Maximum four readings per day
        if (existing.rows.length >= 4) {
            return res.status(409).json({
                message: "You can add only 4 readings per day."
            });
        }

        // 5. Only one reading per slot per day
        const duplicate = existing.rows.some(
            row => row.time_slot === time_slot
        );

        if (duplicate) {
            return res.status(409).json({
                message: `You already have a reading for ${slots[time_slot]} on this date.`
            });
        }

        // Insert reading into PostgreSQL
        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING id, user_id,
             reading_date::text AS reading_date,
             time_slot, glucose_value`,
            [
                userId,
                reading_date,
                time_slot,
                glucose_value
            ]
        );

        return res.status(201).json({
            message: "Reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {

        // Handle duplicate readings at database level
        if (error.code === "23505") {
            const slot = req.body?.time_slot;

            return res.status(409).json({
                message: `You already have a reading for ${slots[slot]} on this date.`
            });
        }

        console.error("Add reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}


// GET ALL READINGS OF LOGGED-IN PATIENT
async function getReadings(req, res) {
    try {
        const userId = req.user.id;

        // Retrieve only the logged-in patient's readings
        const result = await pool.query(
            `SELECT id,
                    reading_date::text AS reading_date,
                    time_slot,
                    glucose_value
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC,
             CASE time_slot
                 WHEN 'MORNING' THEN 1
                 WHEN 'AFTER_BREAKFAST' THEN 2
                 WHEN 'AFTER_LUNCH' THEN 3
                 WHEN 'AFTER_DINNER' THEN 4
             END`,
            [userId]
        );

        return res.status(200).json({
            message: "Readings retrieved successfully.",
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error("Get readings error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}




async function updateReading(req, res) {
    try {
        const userId = req.user.id;
        const readingId = Number(req.params.id);

        const {
            reading_date,
            time_slot,
            glucose_value
        } = req.body || {};

        // Validate reading ID
        if (
            !Number.isInteger(readingId) ||
            readingId <= 0 ||
            readingId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid reading ID."
            });
        }

        // Check whether the reading belongs to the patient
        const existing = await pool.query(
            `SELECT id FROM readings
             WHERE id = $1 AND user_id = $2`,
            [readingId, userId]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        // Validate required glucose value
        if (
            glucose_value === undefined ||
            glucose_value === null ||
            glucose_value === ""
        ) {
            return res.status(400).json({
                message: "Please enter a glucose value."
            });
        }

        // Validate glucose range
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Value must be a whole number between 40 and 600 mg/dl."
            });
        }

        // Validate time slot
        if (
            typeof time_slot !== "string" ||
            !Object.hasOwn(slots, time_slot)
        ) {
            return res.status(400).json({
                message: "Please select a valid time slot."
            });
        }

        // Validate date format
        if (
            typeof reading_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
        ) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        const selectedDate = new Date(
            reading_date + "T00:00:00Z"
        );

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate.toISOString().slice(0, 10) !== reading_date ||
            reading_date.startsWith("0000")
        ) {
            return res.status(400).json({
                message: "Please enter a valid date."
            });
        }

        // Prevent future dates
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (reading_date > today) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        // Check other readings on the selected date
        const otherReadings = await pool.query(
            `SELECT time_slot FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             AND id != $3`,
            [userId, reading_date, readingId]
        );

        // Maximum four readings per day
        if (otherReadings.rows.length >= 4) {
            return res.status(409).json({
                message: "You can add only 4 readings per day."
            });
        }

        // Prevent duplicate time slots
        const duplicate = otherReadings.rows.some(
            row => row.time_slot === time_slot
        );

        if (duplicate) {
            return res.status(409).json({
                message: "A reading already exists for this time slot."
            });
        }

        // Update the existing reading
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING id, user_id,
                       reading_date::text AS reading_date,
                       time_slot, glucose_value`,
            [
                reading_date,
                time_slot,
                glucose_value,
                readingId,
                userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot."
            });
        }

        console.error("Update reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}



async function deleteReading(req, res) {
    try {
        const userId = req.user.id;
        const readingId = Number(req.params.id);

        // Validate reading ID
        if (
            !Number.isInteger(readingId) ||
            readingId <= 0 ||
            readingId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid reading ID."
            });
        }

        // Delete only the logged-in patient's reading
        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [readingId, userId]
        );

        // Check whether the reading exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully.",
            deletedId: result.rows[0].id
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
}

// EXPORT ALL CONTROLLER FUNCTIONS
module.exports = {
    addReading,
    getReadings,
    updateReading,
    deleteReading
};
