
require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("./config/db");

async function seedDatabase() {

    let client;

    try {

        client = await pool.connect();

        await client.query("BEGIN");

        const name = "Sweety Demo User";
        const email = "demo@sweety.com";
        const password = "Sweety@123";

        const hashedPassword = await bcrypt.hash(password, 12);

        // Create demo user if not already available

        await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING`,
            [name, email, hashedPassword]
        );

        const userResult = await client.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        const userId = userResult.rows[0].id;

        // Sample glucose readings

        const readings = [
            ["2026-11-01", "MORNING", 90],
            ["2026-11-10", "AFTER_BREAKFAST", 130],
            ["2026-11-15", "AFTER_LUNCH", 150],
            ["2026-11-30", "AFTER_DINNER", 120],

            ["2026-12-01", "MORNING", 95],
            ["2026-12-05", "AFTER_BREAKFAST", 135],
            ["2026-12-10", "AFTER_LUNCH", 145],

            ["2026-12-19", "MORNING", 92],
            ["2026-12-19", "AFTER_BREAKFAST", 128],
            ["2026-12-19", "AFTER_LUNCH", 142],
            ["2026-12-19", "AFTER_DINNER", 118]
        ];

        for (const reading of readings) {

            await client.query(
                `INSERT INTO readings
                (user_id, reading_date, time_slot, glucose_value)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT
                (user_id, reading_date, time_slot)
                DO NOTHING`,
                [userId, ...reading]
            );

        }

        await client.query("COMMIT");

        console.log("Demo data inserted successfully!");
        console.log("Email:", email);
        console.log("Password:", password);

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Seed failed:", error.message);
        process.exitCode = 1;

    } finally {

        if (client) {
            client.release();
        }

        await pool.end();

    }

}

seedDatabase();
