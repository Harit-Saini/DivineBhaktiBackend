
const express = require("express");
const router = express.Router();

const {
    addMantra,
    getAllMantras,
    getMantraById,
    updateMantra,
    deleteMantra
} = require("../controllers/mantraController");

const authMiddleware = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

// Public APIs
router.get("/", getAllMantras);
router.get("/:id", validateObjectId("id"), getMantraById);

// Admin protected APIs
router.post("/", authMiddleware, addMantra);
router.put("/:id", validateObjectId("id"), authMiddleware, updateMantra);
router.delete("/:id", validateObjectId("id"), authMiddleware, deleteMantra);

module.exports = router;
