require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log("Admin already exists!");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await Admin.create({
            email,
            password: hashedPassword
        });

        console.log("Admin created successfully!");

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.log("ADMIN_EMAIL or ADMIN_PASSWORD missing in .env");
} else {
    createAdmin();
}
