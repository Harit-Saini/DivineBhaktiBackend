
const express = require("express");

const router = express.Router();

// Controllers
const {
    createOrder,
    verifyPayment
} = require("../controllers/paymentController");

// Middleware
const userAuthMiddleware = require("../middleware/userAuthMiddleware");


// Create Razorpay Order
router.post(
    "/create-order",
    userAuthMiddleware,
    createOrder
);


// Verify Razorpay Payment
router.post(
    "/verify",
    userAuthMiddleware,
    verifyPayment
);


module.exports = router;
