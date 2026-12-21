
const express = require("express");

const router = express.Router();

const {
    createPrayer,
    getAllPrayers,
    getSinglePrayer,
    updatePrayer,
    deletePrayer,
    togglePrayerLike,
    adminGetAllPrayers,
    adminUpdatePrayer,
    adminDeletePrayer
} = require("../controllers/prayerController");

const {
    prayerUserAuth,
    prayerAdminAuth
} = require("../middleware/prayerAuthMiddleware");


// USER ROUTES

router.post("/", prayerUserAuth, createPrayer);

router.get("/", prayerUserAuth, getAllPrayers);

router.get("/:id", prayerUserAuth, getSinglePrayer);

router.put("/:id", prayerUserAuth, updatePrayer);

router.delete("/:id", prayerUserAuth, deletePrayer);

router.post("/:id/like", prayerUserAuth, togglePrayerLike);


// ADMIN ROUTES

router.get(
    "/admin/all",
    prayerAdminAuth,
    adminGetAllPrayers
);

router.put(
    "/admin/:id",
    prayerAdminAuth,
    adminUpdatePrayer
);

router.delete(
    "/admin/:id",
    prayerAdminAuth,
    adminDeletePrayer
);


module.exports = router;
