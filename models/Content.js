
const mongoose = require("mongoose");

const contentSchema = new mongoose.Schema(
    {
        subcategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subcategory",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: ["image", "ringtone", "mantra"],
            required: true
        },

        image: {
            url: String,
            public_id: String
        },

        audio: {
            url: String,
            public_id: String
        },

        mantra: {
            type: String,
            trim: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Content", contentSchema);
