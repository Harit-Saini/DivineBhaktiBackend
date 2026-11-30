const mongoose = require("mongoose");

const subcategorySchema = new mongoose.Schema(
    {
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        image: {
            url: {
                type: String,
                required: true
            },

            public_id: {
                type: String,
                required: true
            }
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Subcategory", subcategorySchema);