const Plan = require("../models/Plan");

// GET ALL PLANS
const getPlans = async (req, res) => {
    try {
        const plans = await Plan.find({ isActive: true })
            .sort({ amount: 1 });

        return res.status(200).json({
            success: true,
            total: plans.length,
            plans
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch plans",
            error: error.message
        });
    }
};

module.exports = {
    getPlans
};