
const Subscription = require("../models/Subscription");

// =====================================
// SUBSCRIPTION AUTHORIZATION MIDDLEWARE
// =====================================

const subscriptionMiddleware = async (req, res, next) => {
    try {
        // User must be authenticated first
        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        const userId = req.user._id;

        const currentDate = new Date();

        // Find active and valid subscription
        const subscription = await Subscription.findOne({
            userId,
            status: "active",
            endDate: { $gt: currentDate }
        })
            .populate(
                "planId",
                "name code amount durationDays"
            );

        // No active subscription
        if (!subscription) {

            // Mark expired subscriptions
            await Subscription.updateMany(
                {
                    userId,
                    status: "active",
                    endDate: { $lte: currentDate }
                },
                {
                    $set: { status: "expired" }
                }
            );

            return res.status(403).json({
                success: false,
                message: "Active subscription required",
                subscriptionActive: false,
                nextStep: "PAYMENT"
            });
        }

        // Attach subscription to request
        req.subscription = subscription;

        // Allow access to next middleware/controller
        next();

    } catch (error) {
        console.error("Subscription Middleware Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify subscription"
        });
    }
};

module.exports = subscriptionMiddleware;
