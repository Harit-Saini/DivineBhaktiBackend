require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const subcategoryRoutes = require("./routes/subcategoryRoutes");
const contentRoutes = require("./routes/contentRoutes");
const wallpaperRoutes = require("./routes/wallpaperRoutes");
const ringtoneRoutes = require("./routes/ringtoneRoutes");
const mantraRoutes = require("./routes/mantraRoutes");
const sliderRoutes = require("./routes/sliderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Database
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/wallpapers", wallpaperRoutes);
app.use("/api/ringtones", ringtoneRoutes);
app.use("/api/mantras", mantraRoutes);
app.use("/api/sliders", sliderRoutes);

app.get("/", (req, res) => {
    res.send("Divine Bhakti Backend Running Successfully");
});

// Server
const PORT = process.env.PORT || 7003;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});