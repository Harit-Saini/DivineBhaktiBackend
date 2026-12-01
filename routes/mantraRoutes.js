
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

// Public APIs
router.get("/", getAllMantras);
router.get("/:id", getMantraById);

// Admin protected APIs
router.post("/", authMiddleware, addMantra);
router.put("/:id", authMiddleware, updateMantra);
router.delete("/:id", authMiddleware, deleteMantra);

module.exports = router;
