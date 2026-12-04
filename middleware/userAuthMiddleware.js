
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const userAuthMiddleware = async (req, res, next) => {
    try {
        // Authorization header se token lena
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authorization token required"
            });
        }

        // Bearer ke baad wala token
        const token = authHeader.split(" ")[1];

        // JWT token verify karna
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Token se user ID nikalna
        const userId = decoded.id || decoded._id || decoded.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid user token"
            });
        }

        // Database mein user find karna
        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        // User data request ke saath attach karna
        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = userAuthMiddleware;
