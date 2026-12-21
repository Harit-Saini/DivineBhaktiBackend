
const Ringtone = require("../models/Ringtone");
const cloudinary = require("../config/cloudinary");

// Upload file to Cloudinary
const uploadToCloudinary = (buffer, resourceType, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: resourceType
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

// Delete Cloudinary file
const deleteFromCloudinary = async (publicId, resourceType) => {
    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType
    });
};

// ADD RINGTONE (ADMIN)
exports.addRingtone = async (req, res) => {
    let uploadedAudio;
    let uploadedImage;

    try {
        const { title } = req.body;

        const audioFile = req.files?.audio?.[0];
        const imageFile = req.files?.image?.[0];

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Ringtone title is required"
            });
        }

        if (!audioFile || !imageFile) {
            return res.status(400).json({
                success: false,
                message: "Both audio and image are required"
            });
        }

        // Upload Audio
        uploadedAudio = await uploadToCloudinary(
            audioFile.buffer,
            "video",
            "DivineBhakti/Ringtones/Audio"
        );

        // Upload Image
        uploadedImage = await uploadToCloudinary(
            imageFile.buffer,
            "image",
            "DivineBhakti/Ringtones/Images"
        );

        const ringtone = await Ringtone.create({
            title: title.trim(),

            audio: {
                url: uploadedAudio.secure_url,
                public_id: uploadedAudio.public_id
            },

            image: {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            }
        });

        res.status(201).json({
            success: true,
            message: "Ringtone uploaded successfully",
            ringtone
        });

    } catch (error) {
        if (uploadedAudio) {
            await deleteFromCloudinary(
                uploadedAudio.public_id,
                "video"
            ).catch(() => {});
        }

        if (uploadedImage) {
            await deleteFromCloudinary(
                uploadedImage.public_id,
                "image"
            ).catch(() => {});
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL RINGTONES (PUBLIC)
exports.getAllRingtones = async (req, res) => {
    try {
        const ringtones = await Ringtone.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            total: ringtones.length,
            ringtones
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE RINGTONE (PUBLIC)
exports.getRingtoneById = async (req, res) => {
    try {
        const ringtone = await Ringtone.findById(req.params.id);

        if (!ringtone) {
            return res.status(404).json({
                success: false,
                message: "Ringtone not found"
            });
        }

        res.status(200).json({
            success: true,
            ringtone
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE RINGTONE (ADMIN)
exports.updateRingtone = async (req, res) => {
    let uploadedAudio;
    let uploadedImage;

    try {
        const { title } = req.body;

        const ringtone = await Ringtone.findById(req.params.id);

        if (!ringtone) {
            return res.status(404).json({
                success: false,
                message: "Ringtone not found"
            });
        }

        const audioFile = req.files?.audio?.[0];
        const imageFile = req.files?.image?.[0];

        const oldAudioId = ringtone.audio.public_id;
        const oldImageId = ringtone.image.public_id;

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty"
                });
            }

            ringtone.title = title.trim();
        }

        if (audioFile) {
            uploadedAudio = await uploadToCloudinary(
                audioFile.buffer,
                "video",
                "DivineBhakti/Ringtones/Audio"
            );

            ringtone.audio = {
                url: uploadedAudio.secure_url,
                public_id: uploadedAudio.public_id
            };
        }

        if (imageFile) {
            uploadedImage = await uploadToCloudinary(
                imageFile.buffer,
                "image",
                "DivineBhakti/Ringtones/Images"
            );

            ringtone.image = {
                url: uploadedImage.secure_url,
                public_id: uploadedImage.public_id
            };
        }

        await ringtone.save();

        // Delete old files after successful database update
        if (uploadedAudio) {
            await deleteFromCloudinary(oldAudioId, "video");
        }

        if (uploadedImage) {
            await deleteFromCloudinary(oldImageId, "image");
        }

        res.status(200).json({
            success: true,
            message: "Ringtone updated successfully",
            ringtone
        });

    } catch (error) {
        if (uploadedAudio) {
            await deleteFromCloudinary(
                uploadedAudio.public_id,
                "video"
            ).catch(() => {});
        }

        if (uploadedImage) {
            await deleteFromCloudinary(
                uploadedImage.public_id,
                "image"
            ).catch(() => {});
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE RINGTONE (ADMIN)
exports.deleteRingtone = async (req, res) => {
    try {
        const ringtone = await Ringtone.findById(req.params.id);

        if (!ringtone) {
            return res.status(404).json({
                success: false,
                message: "Ringtone not found"
            });
        }

        await ringtone.deleteOne();

        // Delete audio and image from Cloudinary
        await Promise.all([
            deleteFromCloudinary(
                ringtone.audio.public_id,
                "video"
            ),
            deleteFromCloudinary(
                ringtone.image.public_id,
                "image"
            )
        ]);

        res.status(200).json({
            success: true,
            message: "Ringtone deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
