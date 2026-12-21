const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const upload = require("../middleware/upload");

const {
    createSubcategory,
    getSubcategories,
    updateSubcategory,
    deleteSubcategory
} = require("../controllers/subcategoryController");

// Public API
router.get(
    "/category/:categoryId",
    validateObjectId("categoryId"),
    getSubcategories
);

// Admin Only APIs
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    createSubcategory
);

router.put(
    "/:id",
    validateObjectId("id"),
    authMiddleware,
    upload.single("image"),
    updateSubcategory
);

router.delete(
    "/:id",
    validateObjectId("id"),
    authMiddleware,
    deleteSubcategory
);

module.exports = router;