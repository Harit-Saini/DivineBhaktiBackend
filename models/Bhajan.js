
const mongoose = require("mongoose");

const bhajanSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    songUrl: {
      type: String,
      required: true
    },

    publicId: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Bhajan = mongoose.model("Bhajan", bhajanSchema);

module.exports = Bhajan;
