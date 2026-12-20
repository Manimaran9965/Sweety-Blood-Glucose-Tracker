require("dotenv").config();

const fs = require("fs");
const path = require("path");

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");
        const schema = fs.readFileSync(
            path.join(__dirname, "..", "schema.sql"),
            "utf8"
        );
        await pool.query(schema);
        console.log("Database schema is ready");

        app.listen(PORT, () => {
            console.log(`Sweety server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database startup failed:", error.message);
        process.exit(1);
    }
}

startServer();