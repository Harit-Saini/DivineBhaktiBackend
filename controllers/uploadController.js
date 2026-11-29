const cloudinary = require("../config/cloudinary");

const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image or video"
            });
        }

        const isImage = req.file.mimetype.startsWith("image/");
        const isVideo = req.file.mimetype.startsWith("video/");

        if (!isImage && !isVideo) {
            return res.status(400).json({
                success: false,
                message: "Only images and videos are allowed"
            });
        }

        const resourceType = isVideo ? "video" : "image";

        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "divine_bhakti",
                    resource_type: resourceType
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        res.status(200).json({
            success: true,
            message: "File uploaded successfully",
            file: {
                url: result.secure_url,
                public_id: result.public_id,
                resource_type: result.resource_type
            }
        });

    } catch (error) {
        console.log("Upload Error:", error.message);

        res.status(500).json({
            success: false,
            message: "File upload failed"
        });
    }
};

module.exports = { uploadFile };