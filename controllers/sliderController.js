const Slider = require("../models/Slider");
const cloudinary = require("../config/cloudinary");

// ADD SLIDER
exports.addSlider = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            !req.file
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, description and image are required"
            });
        }

        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "DivineBhakti/Sliders",
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );

            stream.end(req.file.buffer);
        });

        const slider = await Slider.create({
            title: title.trim(),
            description: description.trim(),
            image: {
                url: result.secure_url,
                public_id: result.public_id
            }
        });

        res.status(201).json({
            success: true,
            message: "Slider uploaded successfully",
            slider
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL SLIDERS
exports.getSliders = async (req, res) => {
    try {
        const sliders = await Slider.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            total: sliders.length,
            sliders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE SLIDER
exports.getSingleSlider = async (req, res) => {
    try {
        const slider = await Slider.findById(req.params.id);

        if (!slider) {
            return res.status(404).json({
                success: false,
                message: "Slider not found"
            });
        }

        res.status(200).json({
            success: true,
            slider
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE SLIDER
exports.deleteSlider = async (req, res) => {
    try {
        const slider = await Slider.findById(req.params.id);

        if (!slider) {
            return res.status(404).json({
                success: false,
                message: "Slider not found"
            });
        }

        await cloudinary.uploader.destroy(
            slider.image.public_id
        );

        await slider.deleteOne();

        res.status(200).json({
            success: true,
            message: "Slider deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};