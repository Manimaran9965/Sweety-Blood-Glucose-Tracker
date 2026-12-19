const express = require("express");
const { register, login } = require("../controllers/authController");
const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Protected route for testing
router.get("/profile", authenticate, (req, res) => {
    res.status(200).json({
        message: "Authentication successful",
        userId: req.user.id
    });
});

module.exports = router;