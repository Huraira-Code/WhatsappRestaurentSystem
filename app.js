import express from "express";
import cors from "cors";
import connectDB from "./config/database.js";
import config from "./config/config.js";

// 🔥 ROUTES
import userRoute from "./routes/userRoutes.js";
import itemRoute from "./routes/itemRoutes.js";
import categoryRoute from "./routes/categoryRoutes.js";
import orderRoute from "./routes/orderRoutes.js";

import dotenv from "dotenv";
dotenv.config();

const app = express();
const PORT = config.port || 5000;

// 🔐 MIDDLEWARES
app.use(cors({
    origin: "http://localhost:8080",
    credentials: true
}));
app.use(express.json());

// 🏠 ROOT
app.get("/", (req, res) => {
    res.json({ message: "🚀 POS + CRM Server Running" });
});

// 📦 API ROUTES
app.use("/api/users", userRoute);
app.use("/api/items", itemRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/orders", orderRoute);


const startServer = async () => {
    try {
        await connectDB();
        console.log("☑️ Database Connected");

        app.listen(PORT, () => {
            console.log(`☑️ Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
};

startServer();