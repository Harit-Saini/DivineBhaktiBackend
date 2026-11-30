
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");

// Public
router.get("/", getCategories);

// Admin Only
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    createCategory
);

router.put(
    "/:id",
    authMiddleware,
    upload.single("image"),
    updateCategory
);

router.delete(
    "/:id",
    authMiddleware,
    deleteCategory
);

module.exports = router;
