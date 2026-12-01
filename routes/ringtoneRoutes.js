
const express = require("express");
const router = express.Router();

const {
    addRingtone,
    getAllRingtones,
    getRingtoneById,
    updateRingtone,
    deleteRingtone
} = require("../controllers/ringtoneController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// PUBLIC ROUTES
router.get("/", getAllRingtones);
router.get("/:id", getRingtoneById);

// ADMIN ROUTES
router.post(
    "/",
    authMiddleware,
    upload.fields([
        { name: "audio", maxCount: 1 },
        { name: "image", maxCount: 1 }
    ]),
    addRingtone
);

router.put(
    "/:id",
    authMiddleware,
    upload.fields([
        { name: "audio", maxCount: 1 },
        { name: "image", maxCount: 1 }
    ]),
    updateRingtone
);

router.delete(
    "/:id",
    authMiddleware,
    deleteRingtone
);

module.exports = router;
