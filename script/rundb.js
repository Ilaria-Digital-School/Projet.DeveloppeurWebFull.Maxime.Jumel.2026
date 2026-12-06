const mongoose = require("mongoose");
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL;

mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    heartbeatFrequencyMS: 30000,
    maxPoolSize: 5,
    minPoolSize: 1,
    family: 4,
});

mongoose.connection.on("connected", () => {
    console.log("🟢=> Database connected to MongoDB");
});

mongoose.connection.on("reconnected", () => {
    console.log("🟡=> MongoDB reconnecté");
});

mongoose.connection.on("disconnected", () => {
    console.warn("🔴=> MongoDB déconnecté — tentative de reconnexion automatique...");
});

mongoose.connection.on("error", (err) => {
    console.error("🔴=> Erreur connexion MongoDB:", err.message);
});

module.exports = mongoose.connection;