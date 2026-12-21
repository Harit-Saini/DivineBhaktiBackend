
const Bhajan = require("../models/Bhajan");
const cloudinary = require("../config/cloudinary");

// Cloudinary par audio upload
const uploadAudio = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "divine_bhakti/bhajans",
        resource_type: "video"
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

// 1. Create Bhajan (Admin)
exports.createBhajan = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Bhajan title is required"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Bhajan audio file is required"
      });
    }

    if (!req.file.mimetype.startsWith("audio/")) {
      return res.status(400).json({
        success: false,
        message: "Only audio files are allowed"
      });
    }

    const result = await uploadAudio(req.file.buffer);

    const bhajan = await Bhajan.create({
      title: title.trim(),
      songUrl: result.secure_url,
      publicId: result.public_id
    });

    res.status(201).json({
      success: true,
      message: "Bhajan created successfully",
      bhajan
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Get All Bhajans (Public)
exports.getAllBhajans = async (req, res) => {
  try {
    const bhajans = await Bhajan.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      total: bhajans.length,
      bhajans
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Get Single Bhajan (Public)
exports.getSingleBhajan = async (req, res) => {
  try {
    const bhajan = await Bhajan.findById(req.params.id);

    if (!bhajan) {
      return res.status(404).json({
        success: false,
        message: "Bhajan not found"
      });
    }

    res.status(200).json({
      success: true,
      bhajan
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 4. Update Bhajan (Admin)
exports.updateBhajan = async (req, res) => {
  try {
    const { title } = req.body;

    const bhajan = await Bhajan.findById(req.params.id);

    if (!bhajan) {
      return res.status(404).json({
        success: false,
        message: "Bhajan not found"
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty"
        });
      }

      bhajan.title = title.trim();
    }

    if (req.file) {
      if (!req.file.mimetype.startsWith("audio/")) {
        return res.status(400).json({
          success: false,
          message: "Only audio files are allowed"
        });
      }

      // Upload new audio first
      const result = await uploadAudio(req.file.buffer);

      const oldPublicId = bhajan.publicId;

      bhajan.songUrl = result.secure_url;
      bhajan.publicId = result.public_id;

      await bhajan.save();

      // Delete old audio after successful update
      try {
        await cloudinary.uploader.destroy(oldPublicId, {
          resource_type: "video"
        });
      } catch (deleteError) {
        console.error("Old audio deletion failed:", deleteError.message);
      }
    } else {
      await bhajan.save();
    }

    res.status(200).json({
      success: true,
      message: "Bhajan updated successfully",
      bhajan
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 5. Delete Bhajan (Admin)
exports.deleteBhajan = async (req, res) => {
  try {
    const bhajan = await Bhajan.findById(req.params.id);

    if (!bhajan) {
      return res.status(404).json({
        success: false,
        message: "Bhajan not found"
      });
    }

    // Delete audio from Cloudinary
    await cloudinary.uploader.destroy(bhajan.publicId, {
      resource_type: "video"
    });

    // Delete record from MongoDB
    await Bhajan.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Bhajan deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
