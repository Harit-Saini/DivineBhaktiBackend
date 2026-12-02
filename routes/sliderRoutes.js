const express = require("express");
const router = express.Router();

const {
    addSlider,
    getSliders,
    getSingleSlider,
    deleteSlider
} = require("../controllers/sliderController");

const upload = require("../middleware/upload");

const authMiddleware = require("../middleware/authMiddleware");

// ADD SLIDER
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    addSlider
);

// GET ALL SLIDERS
router.get("/", getSliders);

// GET SINGLE SLIDER
router.get("/:id", getSingleSlider);

// DELETE SLIDER
router.delete("/:id", authMiddleware, deleteSlider);

module.exports = router;