
const Content = require("../models/Content");
const Subcategory = require("../models/Subcategory");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");

// Cloudinary upload
const uploadFile = (fileBuffer, resourceType, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: folder,
                resource_type: resourceType
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(fileBuffer);
    });
};

// Cloudinary delete
const deleteFile = async (publicId, resourceType) => {
    if (publicId) {
        await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType
        });
    }
};


// 1. CREATE CONTENT
exports.createContent = async (req, res) => {
    try {
        const { subcategoryId, title, type, mantra } = req.body;

        if (
            !mongoose.isValidObjectId(subcategoryId) ||
            typeof title !== "string" ||
            !title.trim() ||
            !type
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid subcategory ID, title and type are required"
            });
        }

        if (!["image", "ringtone", "mantra"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid content type"
            });
        }

        const subcategory = await Subcategory.findById(subcategoryId);

        if (!subcategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        }

        // Mantra validation
        if (
            type === "mantra" &&
            (typeof mantra !== "string" || !mantra.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Mantra text is required"
            });
        }

        // Image and ringtone require file
        if ((type === "image" || type === "ringtone") && !req.file) {
            return res.status(400).json({
                success: false,
                message: `${type} file is required`
            });
        }

        let contentData = {
            subcategory: subcategoryId,
            title: title.trim(),
            type
        };

        // Image upload
        if (type === "image") {
            const uploadedFile = await uploadFile(
                req.file.buffer,
                "image",
                "DivineBhakti/Content/Images"
            );

            contentData.image = {
                url: uploadedFile.secure_url,
                public_id: uploadedFile.public_id
            };
        }

        // Ringtone upload
        if (type === "ringtone") {
            const uploadedFile = await uploadFile(
                req.file.buffer,
                "video",
                "DivineBhakti/Content/Ringtones"
            );

            contentData.audio = {
                url: uploadedFile.secure_url,
                public_id: uploadedFile.public_id
            };
        }

        // Mantra text
        if (type === "mantra") {
            contentData.mantra = mantra.trim();
        }

        const content = await Content.create(contentData);

        res.status(201).json({
            success: true,
            message: "Content created successfully",
            content
        });

    } catch (error) {
        console.error("Create Content Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create content",
            error: error.message
        });
    }
};


// 2. GET CONTENT BY SUBCATEGORY
exports.getContents = async (req, res) => {
    try {
        const { subcategoryId } = req.params;

        const subcategory = await Subcategory.findById(subcategoryId);

        if (!subcategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        }

        const contents = await Content.find({
            subcategory: subcategoryId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            subcategory: subcategory.title,
            total: contents.length,
            contents
        });

    } catch (error) {
        console.error("Get Contents Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch contents",
            error: error.message
        });
    }
};


// 3. UPDATE CONTENT
exports.updateContent = async (req, res) => {
    try {
        const { title, mantra } = req.body;

        const content = await Content.findById(req.params.id);

        if (!content) {
            return res.status(404).json({
                success: false,
                message: "Content not found"
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty"
                });
            }

            content.title = title.trim();
        }

        // Update mantra text
        if (content.type === "mantra" && mantra !== undefined) {
            if (typeof mantra !== "string" || !mantra.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Mantra cannot be empty"
                });
            }

            content.mantra = mantra.trim();
        }

        // Update image
        if (content.type === "image" && req.file) {
            const uploadedFile = await uploadFile(
                req.file.buffer,
                "image",
                "DivineBhakti/Content/Images"
            );

            const oldPublicId = content.image?.public_id;

            content.image = {
                url: uploadedFile.secure_url,
                public_id: uploadedFile.public_id
            };

            if (oldPublicId) {
                await deleteFile(oldPublicId, "image");
            }
        }

        // Update ringtone
        if (content.type === "ringtone" && req.file) {
            const uploadedFile = await uploadFile(
                req.file.buffer,
                "video",
                "DivineBhakti/Content/Ringtones"
            );

            const oldPublicId = content.audio?.public_id;

            content.audio = {
                url: uploadedFile.secure_url,
                public_id: uploadedFile.public_id
            };

            if (oldPublicId) {
                await deleteFile(oldPublicId, "video");
            }
        }

        await content.save();

        res.status(200).json({
            success: true,
            message: "Content updated successfully",
            content
        });

    } catch (error) {
        console.error("Update Content Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update content",
            error: error.message
        });
    }
};


// 4. DELETE CONTENT
exports.deleteContent = async (req, res) => {
    try {
        const content = await Content.findById(req.params.id);

        if (!content) {
            return res.status(404).json({
                success: false,
                message: "Content not found"
            });
        }

        // Delete Cloudinary image
        if (content.type === "image" && content.image?.public_id) {
            await deleteFile(content.image.public_id, "image");
        }

        // Delete Cloudinary ringtone
        if (content.type === "ringtone" && content.audio?.public_id) {
            await deleteFile(content.audio.public_id, "video");
        }

        await Content.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Content deleted successfully"
        });

    } catch (error) {
        console.error("Delete Content Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete content",
            error: error.message
        });
    }
};
