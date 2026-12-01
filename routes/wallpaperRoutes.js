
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
const upload = require("../middleware/upload");

// PUBLIC ROUTES
router.get("/", getAllWallpapers);
router.get("/:id", getWallpaperById);

// ADMIN ROUTES
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    addWallpaper
);

router.put(
    "/:id",
    authMiddleware,
    upload.single("image"),
    updateWallpaper
);

router.delete(
    "/:id",
    authMiddleware,
    deleteWallpaper
);

module.exports = router;
