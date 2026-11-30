
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
    createContent,
    getContents,
    updateContent,
    deleteContent
} = require("../controllers/contentController");

// Public API
router.get("/subcategory/:subcategoryId", getContents);

// Admin Only APIs
router.post(
    "/",
    authMiddleware,
    upload.single("file"),
    createContent
);

router.put(
    "/:id",
    authMiddleware,
    upload.single("file"),
    updateContent
);

router.delete(
    "/:id",
    authMiddleware,
    deleteContent
);

module.exports = router;
