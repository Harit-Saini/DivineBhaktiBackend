
const Wallpaper = require("../models/Wallpaper");
const cloudinary = require("../config/cloudinary");

// Cloudinary Upload Function
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "DivineBhakti/Wallpapers",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

// ADD WALLPAPER (ADMIN)
exports.addWallpaper = async (req, res) => {
    try {
        const { title } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Wallpaper title is required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Wallpaper image is required"
            });
        }

        const uploadedImage = await uploadToCloudinary(
            req.file.buffer
        );

        const wallpaper = await Wallpaper.create({
            title: title.trim(),
            image: {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            }
        });

        res.status(201).json({
            success: true,
            message: "Wallpaper uploaded successfully",
            wallpaper
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL WALLPAPERS (PUBLIC)
exports.getAllWallpapers = async (req, res) => {
    try {
        const wallpapers = await Wallpaper.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            total: wallpapers.length,
            wallpapers
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE WALLPAPER (PUBLIC)
exports.getWallpaperById = async (req, res) => {
    try {
        const wallpaper = await Wallpaper.findById(req.params.id);

        if (!wallpaper) {
            return res.status(404).json({
                success: false,
                message: "Wallpaper not found"
            });
        }

        res.status(200).json({
            success: true,
            wallpaper
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE WALLPAPER (ADMIN)
exports.updateWallpaper = async (req, res) => {
    try {
        const { title } = req.body;

        const wallpaper = await Wallpaper.findById(req.params.id);

        if (!wallpaper) {
            return res.status(404).json({
                success: false,
                message: "Wallpaper not found"
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Wallpaper title cannot be empty"
                });
            }

            wallpaper.title = title.trim();
        }

        if (req.file) {
            const uploadedImage = await uploadToCloudinary(
                req.file.buffer
            );

            await cloudinary.uploader.destroy(
                wallpaper.image.public_id
            );

            wallpaper.image = {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            };
        }

        await wallpaper.save();

        res.status(200).json({
            success: true,
            message: "Wallpaper updated successfully",
            wallpaper
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE WALLPAPER (ADMIN)
exports.deleteWallpaper = async (req, res) => {
    try {
        const wallpaper = await Wallpaper.findById(req.params.id);

        if (!wallpaper) {
            return res.status(404).json({
                success: false,
                message: "Wallpaper not found"
            });
        }

        await cloudinary.uploader.destroy(
            wallpaper.image.public_id
        );

        await wallpaper.deleteOne();

        res.status(200).json({
            success: true,
            message: "Wallpaper deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
