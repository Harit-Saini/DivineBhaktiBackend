
const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        planId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            required: true
        },

        paymentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Payment",
            required: true,
            unique: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["active", "expired", "cancelled"],
            default: "active",
            index: true
        },

        cancelledAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Subscription lookup
subscriptionSchema.index({
    userId: 1,
    status: 1,
    endDate: 1
});

// One active subscription per user
subscriptionSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "active"
        }
    }
);

module.exports = mongoose.model(
    "Subscription",
    subscriptionSchema
);
