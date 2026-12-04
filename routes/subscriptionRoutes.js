
const express = require("express");

const router = express.Router();

const {
    getMySubscription
} = require("../controllers/subscriptionController");

const userAuthMiddleware = require("../middleware/userAuthMiddleware");

// Get logged-in user's subscription
router.get(
    "/my-subscription",
    userAuthMiddleware,
    getMySubscription
);

module.exports = router;
