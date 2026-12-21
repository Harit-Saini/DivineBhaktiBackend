
const mongoose = require("mongoose");
const Mantra = require("../models/Mantra");

// ADD MANTRA
exports.addMantra = async (req, res) => {
    try {
        const { title, mantra } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof mantra !== "string" ||
            !mantra.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Mantra name and full mantra are required"
            });
        }

        const newMantra = await Mantra.create({
            title,
            mantra
        });

        res.status(201).json({
            success: true,
            message: "Mantra added successfully",
            mantra: newMantra
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL MANTRA NAMES
exports.getAllMantras = async (req, res) => {
    try {
        const mantras = await Mantra.find()
            .select("title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            total: mantras.length,
            mantras
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET FULL MANTRA BY ID
exports.getMantraById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mantra ID"
            });
        }

        const mantra = await Mantra.findById(id);

        if (!mantra) {
            return res.status(404).json({
                success: false,
                message: "Mantra not found"
            });
        }

        res.status(200).json({
            success: true,
            mantra
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE MANTRA
exports.updateMantra = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mantra ID"
            });
        }

        const { title, mantra } = req.body;

        if (
            (title !== undefined &&
                (typeof title !== "string" || !title.trim())) ||
            (mantra !== undefined &&
                (typeof mantra !== "string" || !mantra.trim())) ||
            (title === undefined && mantra === undefined)
        ) {
            return res.status(400).json({
                success: false,
                message: "A non-empty title or mantra is required"
            });
        }

        const updates = {};
        if (title !== undefined) updates.title = title.trim();
        if (mantra !== undefined) updates.mantra = mantra.trim();

        const updatedMantra = await Mantra.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedMantra) {
            return res.status(404).json({
                success: false,
                message: "Mantra not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Mantra updated successfully",
            mantra: updatedMantra
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE MANTRA
exports.deleteMantra = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mantra ID"
            });
        }

        const deletedMantra = await Mantra.findByIdAndDelete(id);

        if (!deletedMantra) {
            return res.status(404).json({
                success: false,
                message: "Mantra not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Mantra deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
