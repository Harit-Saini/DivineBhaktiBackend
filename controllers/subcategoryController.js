const Subcategory = require("../models/Subcategory");
const Category = require("../models/Category");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");

// Cloudinary image upload
const uploadImage = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "DivineBhakti/Subcategories",
                resource_type: "image"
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

// Cloudinary image delete
const deleteImage = async (publicId) => {
    if (publicId) {
        await cloudinary.uploader.destroy(publicId);
    }
};


// 1. CREATE SUBCATEGORY
exports.createSubcategory = async (req, res) => {
    try {
        const { title, categoryId } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Subcategory title is required"
            });
        }

        if (!mongoose.isValidObjectId(categoryId)) {
            return res.status(400).json({
                success: false,
                message: "Valid main category ID is required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Subcategory image is required"
            });
        }

        const mainCategory = await Category.findById(categoryId);

        if (!mainCategory) {
            return res.status(404).json({
                success: false,
                message: "Main category not found"
            });
        }

        const uploadedImage = await uploadImage(req.file.buffer);

        const subcategory = await Subcategory.create({
            category: categoryId,
            title: title.trim(),
            image: {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            }
        });

        res.status(201).json({
            success: true,
            message: "Subcategory created successfully",
            subcategory
        });

    } catch (error) {
        console.error("Create Subcategory Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create subcategory",
            error: error.message
        });
    }
};


// 2. GET SUBCATEGORIES BY MAIN CATEGORY
exports.getSubcategories = async (req, res) => {
    try {
        const { categoryId } = req.params;

        const mainCategory = await Category.findById(categoryId);

        if (!mainCategory) {
            return res.status(404).json({
                success: false,
                message: "Main category not found"
            });
        }

        const subcategories = await Subcategory.find({
            category: categoryId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            mainCategory: mainCategory.title,
            total: subcategories.length,
            subcategories
        });

    } catch (error) {
        console.error("Get Subcategories Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch subcategories",
            error: error.message
        });
    }
};


// 3. UPDATE SUBCATEGORY
exports.updateSubcategory = async (req, res) => {
    try {
        const { title } = req.body;

        const subcategory = await Subcategory.findById(req.params.id);

        if (!subcategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Subcategory title cannot be empty"
                });
            }

            subcategory.title = title.trim();
        }

        if (req.file) {
            const uploadedImage = await uploadImage(req.file.buffer);

            const oldPublicId = subcategory.image.public_id;

            subcategory.image = {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            };

            if (oldPublicId) {
                await deleteImage(oldPublicId);
            }
        }

        await subcategory.save();

        res.status(200).json({
            success: true,
            message: "Subcategory updated successfully",
            subcategory
        });

    } catch (error) {
        console.error("Update Subcategory Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update subcategory",
            error: error.message
        });
    }
};


// 4. DELETE SUBCATEGORY
exports.deleteSubcategory = async (req, res) => {
    try {
        const subcategory = await Subcategory.findById(req.params.id);

        if (!subcategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        }

        if (subcategory.image?.public_id) {
            await deleteImage(subcategory.image.public_id);
        }

        await Subcategory.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Subcategory deleted successfully"
        });

    } catch (error) {
        console.error("Delete Subcategory Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete subcategory",
            error: error.message
        });
    }
};