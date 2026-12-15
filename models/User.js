const mongoose = require("mongoose");
const db = require("../script/rundb");


const UserSchema = new mongoose.Schema({
    pseudo: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin", "developper"], default: "user" },
    status: { type: String, enum: ["active", "inactive"], default: "inactive" },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    // Incrémenté à chaque changement de mot de passe : les sessions ouvertes
    // portent la valeur précédente et sont donc invalidées.
    sessionVersion: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    isBan: { type: Boolean, default: false },
    banReason: { type: String, default: "", maxlength: 300 },
    bannedAt: { type: Date },
    last_ip: { type: String },
    last_login: { type: Date, default: Date.now },
    last_logout: { type: Date },
    solde: { type: Number, default: 0 },
    credits: { type: Number, default: 0 },
    avatar: { type: String, default: "" },
    prj: { type: Number, default: 0 },
    cmd: { type: Number, default: 0 },
    ticket: { type: Number, default: 0 },

    orders: [{
        id: { type: String, required: true },
        name: { type: String, required: true, maxlength: 160 },
        description: { type: String, required: true, maxlength: 3000 },
        client_name: { type: String, required: true, maxlength: 120 },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1, max: 100000 },
        total_price: { type: Number, required: true, min: 0 },
        status: {
            type: String,
            enum: ["En cours", "Complété", "En attente", "Annulé"],
            default: "En cours"
        },
        created_at: { type: Date, default: Date.now },
        updated_at: { type: Date, default: Date.now }
    }],
    totalAcceptedRevenue: { type: Number, default: 0 },

    quoteRequests: [{
        title: { type: String, required: true, maxlength: 120 },
        description: { type: String, required: true, maxlength: 3000 },
        service: { type: String, required: true, maxlength: 80 },
        budget: { type: Number, min: 0, max: 1000000 },
        desiredDate: { type: Date },
        status: { type: String, enum: ["pending", "reviewing", "sent", "accepted", "declined"], default: "pending" },
        adminNote: { type: String, maxlength: 2000, default: "" },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
    }],
    // ticket client projects
    ticketClient: [{
        title: { type: String, required: true },
        email: { type: String, lowercase: true, trim: true },
        message: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ["open", "close", "pending", "repondu"], default: "open" },
        replies: [{
            sender: { type: String, default: "Client" },
            role: { type: String, default: "user" },
            message: { type: String, required: true },
            createdAt: { type: Date, default: Date.now }
        }]
    }]
});

UserSchema.methods.calculateTotalAcceptedRevenue = function() {
    return this.orders
        .filter(order => order.status === "Complété")
        .reduce((sum, order) => sum + (order.total_price || 0), 0);
};

UserSchema.methods.updateTotalAcceptedRevenue = async function() {
    this.totalAcceptedRevenue = this.calculateTotalAcceptedRevenue();
    return this.save();
};

const User = db.model("User", UserSchema);
module.exports = User;
