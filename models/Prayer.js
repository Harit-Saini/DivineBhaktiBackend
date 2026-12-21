
const mongoose = require("mongoose");

const prayerSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            trim: true,
            default: ""
        },

        prayer: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        likes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Prayer", prayerSchema);
