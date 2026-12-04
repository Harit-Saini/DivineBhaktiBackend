
const crypto = require("crypto");
const mongoose = require("mongoose");

const Razorpay = require("../config/razorpay");

const Plan = require("../models/Plan");
const Payment = require("../models/Payment");
const Subscription = require("../models/Subscription");


// =====================================
// CREATE RAZORPAY ORDER
// =====================================

const createOrder = async (req, res) => {
    try {
        const { planId } = req.body;
        const userId = req.user._id;

        // Validate plan ID
        if (!planId || !mongoose.isValidObjectId(planId)) {
            return res.status(400).json({
                success: false,
                message: "Valid Plan ID is required"
            });
        }

        // Find active plan
        const plan = await Plan.findOne({
            _id: planId,
            isActive: true
        });

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Plan not found or inactive"
            });
        }

        // Currency validation
        if (plan.currency !== "INR") {
            return res.status(400).json({
                success: false,
                message: "Unsupported currency"
            });
        }

        // Check existing active subscription
        const activeSubscription = await Subscription.findOne({
            userId,
            status: "active",
            endDate: { $gt: new Date() }
        });

        if (activeSubscription) {
            return res.status(400).json({
                success: false,
                message: "You already have an active subscription"
            });
        }

        // Convert INR to paise
        const amount = Math.round(plan.amount * 100);

        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid plan amount"
            });
        }

        // Create Razorpay Order
        const order = await Razorpay.orders.create({
            amount,
            currency: plan.currency,
            receipt: `receipt_${Date.now()}`,
            notes: {
                userId: userId.toString(),
                planId: plan._id.toString()
            }
        });

        // Save pending payment
        const payment = await Payment.create({
            userId,
            planId: plan._id,
            razorpayOrderId: order.id,
            amount: plan.amount,
            currency: plan.currency,
            durationDays: plan.durationDays,
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Razorpay order created successfully",

            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency
            },

            paymentId: payment._id,

            plan: {
                id: plan._id,
                name: plan.name,
                code: plan.code,
                amount: plan.amount,
                currency: plan.currency,
                durationDays: plan.durationDays
            },

            razorpayKey: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error("Create Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create payment order"
        });
    }
};


// =====================================
// VERIFY RAZORPAY PAYMENT
// =====================================

const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        const userId = req.user._id;

        // Validate request
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are required"
            });
        }

        // Find user's payment order
        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            userId
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment order not found"
            });
        }

        // Already verified payment
        if (payment.status === "success") {
            if (
                payment.razorpayPaymentId !== razorpay_payment_id
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Payment ID mismatch"
                });
            }

            const existingSubscription =
                await Subscription.findOne({
                    paymentId: payment._id
                });

            if (!existingSubscription) {
                return res.status(409).json({
                    success: false,
                    message: "Subscription reconciliation required"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                subscription: existingSubscription
            });
        }

        if (payment.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Payment is not pending"
            });
        }

        // Validate signature format
        if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
            return res.status(400).json({
                success: false,
                message: "Invalid signature format"
            });
        }

        // Generate HMAC signature
        const generatedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                `${payment.razorpayOrderId}|${razorpay_payment_id}`
            )
            .digest("hex");

        const generatedBuffer = Buffer.from(
            generatedSignature,
            "hex"
        );

        const receivedBuffer = Buffer.from(
            razorpay_signature,
            "hex"
        );

        // Compare signatures
        if (
            generatedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(
                generatedBuffer,
                receivedBuffer
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        // Fetch actual payment from Razorpay
        const razorpayPayment =
            await Razorpay.payments.fetch(razorpay_payment_id);

        const expectedAmount = Math.round(
            payment.amount * 100
        );

        // Verify actual payment
        if (
            razorpayPayment.order_id !== payment.razorpayOrderId ||
            razorpayPayment.amount !== expectedAmount ||
            razorpayPayment.currency !== payment.currency ||
            razorpayPayment.status !== "captured"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details verification failed"
            });
        }

        // Check duplicate payment ID
        const duplicatePayment = await Payment.findOne({
            razorpayPaymentId: razorpay_payment_id
        });

        if (duplicatePayment) {
            return res.status(409).json({
                success: false,
                message: "Payment already processed"
            });
        }

        // Check plan exists
        const plan = await Plan.findById(payment.planId);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Plan not found"
            });
        }

        // Validate stored duration
        if (
            !Number.isInteger(payment.durationDays) ||
            payment.durationDays < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment plan duration"
            });
        }

        // =================================
        // MONGODB TRANSACTION
        // =================================

        const session = await mongoose.startSession();

        let subscription;

        try {
            await session.withTransaction(async () => {

                // Recheck pending payment
                const currentPayment = await Payment.findOne({
                    _id: payment._id,
                    userId,
                    status: "pending"
                }).session(session);

                if (!currentPayment) {
                    throw new Error("PAYMENT_ALREADY_PROCESSED");
                }

                // Expire old subscriptions
                await Subscription.updateMany(
                    {
                        userId,
                        status: "active",
                        endDate: { $lte: new Date() }
                    },
                    {
                        $set: {
                            status: "expired"
                        }
                    },
                    { session }
                );

                // Check active subscription
                const activeSubscription =
                    await Subscription.findOne({
                        userId,
                        status: "active",
                        endDate: { $gt: new Date() }
                    }).session(session);

                if (activeSubscription) {
                    throw new Error("ACTIVE_SUBSCRIPTION_EXISTS");
                }

                // Update payment
                currentPayment.razorpayPaymentId =
                    razorpay_payment_id;

                currentPayment.razorpaySignature =
                    razorpay_signature;

                currentPayment.status = "success";

                currentPayment.paidAt = new Date();

                await currentPayment.save({ session });

                // Subscription dates
                const startDate = new Date();

                const endDate = new Date(startDate);

                endDate.setDate(
                    endDate.getDate() + currentPayment.durationDays
                );

                // Create subscription
                const createdSubscription =
                    await Subscription.create(
                        [{
                            userId,
                            planId: currentPayment.planId,
                            paymentId: currentPayment._id,
                            startDate,
                            endDate,
                            status: "active"
                        }],
                        { session }
                    );

                subscription = createdSubscription[0];
            });

        } finally {
            await session.endSession();
        }

        return res.status(200).json({
            success: true,
            message: "Payment verified and subscription activated",

            payment: {
                orderId: payment.razorpayOrderId,
                paymentId: payment.razorpayPaymentId,
                amount: payment.amount,
                currency: payment.currency,
                status: "success"
            },

            subscription
        });

    } catch (error) {
        console.error("Verify Payment Error:", error);

        if (error.message === "PAYMENT_ALREADY_PROCESSED") {
            return res.status(409).json({
                success: false,
                message: "Payment already processed"
            });
        }

        if (error.message === "ACTIVE_SUBSCRIPTION_EXISTS") {
            return res.status(409).json({
                success: false,
                message: "Active subscription already exists"
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate payment or subscription detected"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Payment verification failed"
        });
    }
};


// =====================================
// EXPORT
// =====================================

module.exports = {
    createOrder,
    verifyPayment
};
