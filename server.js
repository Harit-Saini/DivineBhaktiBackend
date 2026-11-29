require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Database
connectDB();

// Routes
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Divine Bhakti Backend Running Successfully");
});

// Server
const PORT = process.env.PORT || 7003;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});