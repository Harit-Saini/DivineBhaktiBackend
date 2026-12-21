
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const upload = require("../middleware/upload");

const {
    createContent,
    getContents,
    updateContent,
    deleteContent
} = require("../controllers/contentController");

// Public API
router.get(
    "/subcategory/:subcategoryId",
    validateObjectId("subcategoryId"),
    getContents
);

// Admin Only APIs
router.post(
    "/",
    authMiddleware,
    upload.single("file"),
    createContent
);

router.put(
    "/:id",
    validateObjectId("id"),
    authMiddleware,
    upload.single("file"),
    updateContent
);

router.delete(
    "/:id",
    validateObjectId("id"),
    authMiddleware,
    deleteContent
);

module.exports = router;
