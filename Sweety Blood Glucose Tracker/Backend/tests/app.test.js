require("dotenv").config({ quiet: true });

jest.mock("../src/config/db", () => ({
    query: jest.fn(),
    end: jest.fn()
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const pool = require("../src/config/db");

const token = jwt.sign(
    { userId: 1 },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

const validReading = {
    reading_date: "2025-12-01",
    time_slot: "MORNING",
    glucose_value: 100
};

beforeEach(() => {
    jest.resetAllMocks();
});

describe("Sweety API Testing", () => {

    // 1. Health API

    test("Health API should return 200", async () => {
        const res = await request(app)
            .get("/api/health");

        expect(res.statusCode).toBe(200);
    });

    // 2. Authentication

    test("Reject request without JWT token", async () => {
        const res = await request(app)
            .get("/api/readings");

        expect(res.statusCode).toBe(401);
    });

    test("Reject invalid JWT token", async () => {
        const res = await request(app)
            .get("/api/readings")
            .set("Authorization", "Bearer invalid-token");

        expect(res.statusCode).toBe(401);
    });

    test("Accept valid JWT token", async () => {
        const res = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
    });

    // 3. Registration validation

    test("Reject empty registration fields", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({});

        expect(res.statusCode).toBe(400);
    });

    // 4. Login validation

    test("Reject empty login fields", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({});

        expect(res.statusCode).toBe(400);
    });

    // 5. Glucose validation

    test.each([39, 601, -50, 95.5, null, "100"])(
        "Reject invalid glucose value: %s",
        async (value) => {
            const res = await request(app)
                .post("/api/readings")
                .set("Authorization", `Bearer ${token}`)
                .send({
                    ...validReading,
                    glucose_value: value
                });

            expect(res.statusCode).toBe(400);
            expect(pool.query).not.toHaveBeenCalled();
        }
    );

    // 6. Future date validation

    test("Reject future reading date", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...validReading,
                reading_date: "2999-01-01"
            });

        expect(res.statusCode).toBe(400);
    });

    // 7. Time slot validation

    test("Reject invalid time slot", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...validReading,
                time_slot: "MIDNIGHT"
            });

        expect(res.statusCode).toBe(400);
    });

    // 8. Missing glucose value

    test("Reject missing glucose value", async () => {
        const res = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2025-12-01",
                time_slot: "MORNING"
            });

        expect(res.statusCode).toBe(400);
    });

    // 9. Retrieve readings using mock data

    test("Retrieve glucose readings successfully", async () => {

        pool.query.mockResolvedValueOnce({
            rows: [
                {
                    id: 1,
                    reading_date: "2025-12-01",
                    time_slot: "MORNING",
                    glucose_value: 100
                }
            ],
            rowCount: 1
        });

        const res = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.readings).toHaveLength(1);
        expect(res.body.readings[0].glucose_value).toBe(100);
    });

    // 10. Daily report calculation

    test("Calculate daily report correctly", async () => {

        pool.query.mockResolvedValueOnce({
            rows: [
                {
                    id: 1,
                    time_slot: "MORNING",
                    glucose_value: 100
                },
                {
                    id: 2,
                    time_slot: "AFTER_BREAKFAST",
                    glucose_value: 130
                },
                {
                    id: 3,
                    time_slot: "AFTER_LUNCH",
                    glucose_value: 150
                },
                {
                    id: 4,
                    time_slot: "AFTER_DINNER",
                    glucose_value: 120
                }
            ],
            rowCount: 4
        });

        const res = await request(app)
            .get("/api/reports/daily?date=2025-12-01")
            .set("Authorization", `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.report.highest).toBe(150);
        expect(res.body.report.lowest).toBe(100);
        expect(res.body.report.average).toBe(125);
        expect(res.body.report.count).toBe(4);
    });

});
