const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");

// Cloudinary par image upload
const uploadImage = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "DivineBhakti/Categories",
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

// Cloudinary se image delete
const deleteImage = async (publicId) => {
    if (publicId) {
        await cloudinary.uploader.destroy(publicId);
    }
};


// 1. CREATE CATEGORY
exports.createCategory = async (req, res) => {
    try {
        const { title } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category title is required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Category image is required"
            });
        }

        const uploadedImage = await uploadImage(req.file.buffer);

        const category = await Category.create({
            title: title.trim(),
            image: {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            }
        });

        res.status(201).json({
            success: true,
            message: "Category created successfully",
            category
        });

    } catch (error) {
        console.error("Create Category Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create category",
            error: error.message
        });
    }
};


// 2. GET ALL CATEGORIES
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            total: categories.length,
            categories
        });

    } catch (error) {
        console.error("Get Categories Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch categories"
        });
    }
};


// 3. UPDATE CATEGORY
exports.updateCategory = async (req, res) => {
    try {
        const { title } = req.body;

        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Category title cannot be empty"
                });
            }

            category.title = title.trim();
        }

        // Agar new image upload hui hai
        if (req.file) {
            const uploadedImage = await uploadImage(req.file.buffer);

            const oldPublicId = category.image.public_id;

            category.image = {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            };

            // New image save hone ke baad old image delete
            if (oldPublicId) {
                await deleteImage(oldPublicId);
            }
        }

        await category.save();

        res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category
        });

    } catch (error) {
        console.error("Update Category Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update category",
            error: error.message
        });
    }
};


// 4. DELETE CATEGORY
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        // Cloudinary image delete
        if (category.image?.public_id) {
            await deleteImage(category.image.public_id);
        }

        // MongoDB category delete
        await Category.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });

    } catch (error) {
        console.error("Delete Category Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete category",
            error: error.message
        });
    }
};
