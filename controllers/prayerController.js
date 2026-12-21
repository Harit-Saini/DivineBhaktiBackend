
const Prayer = require("../models/Prayer");
const User = require("../models/User");


// ========================================
// USER: CREATE NEW PRAYER
// ========================================

exports.createPrayer = async (req, res) => {
    try {
        const { prayer, city } = req.body;

        if (!prayer || !prayer.trim()) {
            return res.status(400).json({
                success: false,
                message: "Prayer is required"
            });
        }

        if (prayer.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Prayer cannot exceed 2000 characters"
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const newPrayer = await Prayer.create({
            userId: user._id,
            name: user.name,
            city: city || "",
            prayer: prayer.trim()
        });

        res.status(201).json({
            success: true,
            message: "Prayer posted successfully",
            data: newPrayer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// USER: GET ALL PRAYERS
// ========================================

exports.getAllPrayers = async (req, res) => {
    try {
        const prayers = await Prayer.find()
            .sort({ createdAt: -1 });

        const data = prayers.map(item => ({
            ...item.toObject(),
            likesCount: item.likes.length,
            isLiked: item.likes.some(
                id => id.toString() === req.userId
            )
        }));

        res.status(200).json({
            success: true,
            total: data.length,
            data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// USER: GET SINGLE PRAYER
// ========================================

exports.getSinglePrayer = async (req, res) => {
    try {
        const prayer = await Prayer.findById(req.params.id);

        if (!prayer) {
            return res.status(404).json({
                success: false,
                message: "Prayer not found"
            });
        }

        res.status(200).json({
            success: true,
            data: {
                ...prayer.toObject(),
                likesCount: prayer.likes.length,
                isLiked: prayer.likes.some(
                    id => id.toString() === req.userId
                )
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// USER: UPDATE OWN PRAYER
// ========================================

exports.updatePrayer = async (req, res) => {
    try {
        const { prayer, city } = req.body;

        const existingPrayer = await Prayer.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!existingPrayer) {
            return res.status(404).json({
                success: false,
                message: "Prayer not found or access denied"
            });
        }

        if (prayer !== undefined) {
            if (!prayer.trim() || prayer.trim().length > 2000) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid prayer text"
                });
            }

            existingPrayer.prayer = prayer.trim();
        }

        if (city !== undefined) {
            existingPrayer.city = city;
        }

        await existingPrayer.save();

        res.status(200).json({
            success: true,
            message: "Prayer updated successfully",
            data: existingPrayer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// USER: DELETE OWN PRAYER
// ========================================

exports.deletePrayer = async (req, res) => {
    try {
        const prayer = await Prayer.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!prayer) {
            return res.status(404).json({
                success: false,
                message: "Prayer not found or access denied"
            });
        }

        res.status(200).json({
            success: true,
            message: "Prayer deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// USER: LIKE / UNLIKE PRAYER
// ========================================

exports.togglePrayerLike = async (req, res) => {
    try {
        const prayer = await Prayer.findById(req.params.id);

        if (!prayer) {
            return res.status(404).json({
                success: false,
                message: "Prayer not found"
            });
        }

        const alreadyLiked = prayer.likes.some(
            id => id.toString() === req.userId
        );

        if (alreadyLiked) {
            prayer.likes = prayer.likes.filter(
                id => id.toString() !== req.userId
            );
        } else {
            prayer.likes.push(req.userId);
        }

        await prayer.save();

        res.status(200).json({
            success: true,
            message: alreadyLiked
                ? "Prayer unliked successfully"
                : "Prayer liked successfully",

            likesCount: prayer.likes.length,
            isLiked: !alreadyLiked
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// ADMIN: GET ALL PRAYERS
// ========================================

exports.adminGetAllPrayers = async (req, res) => {
    try {
        const prayers = await Prayer.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: prayers.length,
            data: prayers.map(item => ({
                ...item.toObject(),
                likesCount: item.likes.length
            }))
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// ADMIN: UPDATE ANY PRAYER
// ========================================

exports.adminUpdatePrayer = async (req, res) => {
    try {
        const { prayer, city } = req.body;

        const existingPrayer = await Prayer.findById(req.params.id);

        if (!existingPrayer) {
            return res.status(404).json({
                success: false,
                message: "Prayer not found"
            });
        }

        if (prayer !== undefined) {
            if (!prayer.trim() || prayer.trim().length > 2000) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid prayer text"
                });
            }

            existingPrayer.prayer = prayer.trim();
        }

        if (city !== undefined) {
            existingPrayer.city = city;
        }

        await existingPrayer.save();

        res.status(200).json({
            success: true,
            message: "Prayer updated by admin",
            data: existingPrayer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ========================================
// ADMIN: DELETE ANY PRAYER
// ========================================

exports.adminDeletePrayer = async (req, res) => {
    try {
        const prayer = await Prayer.findByIdAndDelete(req.params.id);

        if (!prayer) {
            return res.status(404).json({
                success: false,
                message: "Prayer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Prayer deleted by admin"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
