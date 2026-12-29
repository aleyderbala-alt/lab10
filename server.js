const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
    if (MONGO_URI) {
        await mongoose.connect(MONGO_URI, { dbName: "lab10", serverSelectionTimeoutMS: 15000 });
        console.log("MongoDB connected");
    } else {
        console.log("MONGO_URI not set: running without MongoDB (Docker-only demo)");
    }

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
}

start().catch((err) => {
    console.error("Startup failed:", err.message);
    process.exit(1);
});
