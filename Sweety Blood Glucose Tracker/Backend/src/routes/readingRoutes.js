const express = require("express");
const authenticate = require("../middleware/AuthMiddleware");

const {
    addReading,
    getReadings,
    updateReading,
    deleteReading
} = require("../controllers/readingController");

const router = express.Router();

router.post("/", authenticate, addReading);

router.get("/", authenticate, getReadings);

router.put("/:id", authenticate, updateReading);

router.delete("/:id", authenticate, deleteReading);

module.exports = router;