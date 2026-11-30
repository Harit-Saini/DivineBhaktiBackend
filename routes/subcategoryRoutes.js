const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
    createSubcategory,
    getSubcategories,
    updateSubcategory,
    deleteSubcategory
} = require("../controllers/subcategoryController");

// Public API
router.get("/category/:categoryId", getSubcategories);

// Admin Only APIs
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    createSubcategory
);

router.put(
    "/:id",
    authMiddleware,
    upload.single("image"),
    updateSubcategory
);

router.delete(
    "/:id",
    authMiddleware,
    deleteSubcategory
);

module.exports = router;