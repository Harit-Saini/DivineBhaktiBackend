require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

const categoryRoutes = require("./routes/categoryRoutes");
const subcategoryRoutes = require("./routes/subcategoryRoutes");
const contentRoutes = require("./routes/contentRoutes");

const wallpaperRoutes = require("./routes/wallpaperRoutes");
const ringtoneRoutes = require("./routes/ringtoneRoutes");
const mantraRoutes = require("./routes/mantraRoutes");
const sliderRoutes = require("./routes/sliderRoutes");

// Payment & Subscription Routes
const planRoutes = require("./routes/planRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
connectDB();

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Content Routes
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/wallpapers", wallpaperRoutes);
app.use("/api/ringtones", ringtoneRoutes);
app.use("/api/mantras", mantraRoutes);
app.use("/api/sliders", sliderRoutes);

// Payment Routes
app.use("/api/plans", planRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/subscription", subscriptionRoutes);

// Health Check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Divine Bhakti Backend Running Successfully"
    });
});

// Server
const PORT = process.env.PORT || 7003;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
