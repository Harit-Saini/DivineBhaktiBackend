
const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");

const {
  createBhajan,
  getAllBhajans,
  getSingleBhajan,
  updateBhajan,
  deleteBhajan
} = require("../controllers/bhajanController");

const {
  prayerAdminAuth
} = require("../middleware/prayerAuthMiddleware");

// Admin: Create Bhajan
router.post(
  "/",
  prayerAdminAuth,
  upload.single("song"),
  createBhajan
);

// Public: Get All Bhajans
router.get("/", getAllBhajans);

// Public: Get Single Bhajan
router.get("/:id", getSingleBhajan);

// Admin: Update Bhajan
router.put(
  "/:id",
  prayerAdminAuth,
  upload.single("song"),
  updateBhajan
);

// Admin: Delete Bhajan
router.delete("/:id", prayerAdminAuth, deleteBhajan);

module.exports = router;
