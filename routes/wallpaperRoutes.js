
const express = require("express");
const router = express.Router();

const {
    addWallpaper,
    getAllWallpapers,
    getWallpaperById,
    updateWallpaper,
    deleteWallpaper
} = require("../controllers/wallpaperController");

const authMiddleware = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const upload = require("../middleware/upload");

// PUBLIC ROUTES
router.get("/", getAllWallpapers);
router.get("/:id", validateObjectId("id"), getWallpaperById);

// ADMIN ROUTES
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    addWallpaper
);

router.put(
    "/:id",
    validateObjectId("id"),
    authMiddleware,
    upload.single("image"),
    updateWallpaper
);

router.delete(
    "/:id",
    validateObjectId("id"),
    authMiddleware,
    deleteWallpaper
);

module.exports = router;
