require("dotenv").config();

// ──────────────────────────────────────────────
// Validation des variables d'environnement critiques
// (fail-fast avant tout démarrage)
// ──────────────────────────────────────────────
if (!process.env.JWT_SECRET) {
    console.error("❌ Erreur : JWT_SECRET non défini dans .env");
    process.exit(1);
}
if (!process.env.MONGO_URL) {
    console.error("❌ Erreur : MONGO_URL non défini dans .env");
    process.exit(1);
}
if (
    process.env.NODE_ENV === "production" &&
    (!process.env.RECAPTCHA_SITE_KEY || !process.env.RECAPTCHA_SECRET_KEY)
) {
    console.error("❌ Erreur : RECAPTCHA_SITE_KEY et RECAPTCHA_SECRET_KEY doivent être définies en production.");
    process.exit(1);
}

const { app, port, scriptRun } = require("./script/serverRun");
const apiRouter = require("./router/api");
const db = require("./script/rundb");
const { rateLimit } = require("express-rate-limit");
const isRateLimitEnabled = process.env.NODE_ENV !== "development";

// ──────────────────────────────────────────────
// Rate Limiting
// ──────────────────────────────────────────────

// Limiteur global : 300 requêtes / 15 min par IP (navigation normale)
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        errcode: 429,
        message: "Trop de requêtes. Veuillez réessayer dans quelques minutes."
    }
});

// Limiteur auth : 20 tentatives / 15 min (connexion + inscription)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        errcode: 429,
        message: "Trop de tentatives de connexion. Réessayez dans 15 minutes."
    }
});

// Réinitialisation de mot de passe : 5 envois / heure
const passwordResetLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        errcode: 429,
        message: "Trop de demandes de réinitialisation. Réessayez dans une heure."
    }
});

// ──────────────────────────────────────────────
// Middlewares
// ──────────────────────────────────────────────

// Bloquer l'accès aux fichiers sensibles
app.use((req, res, next) => {
    const path = req.path.toLowerCase();
    const blocked = [
        '/.env',
        '/.env.local',
        '/.env.example',
        '/.git',
        '/.gitignore',
        '/package.json',
        '/package-lock.json',
        '/config.js',
        '/.ds_store',
        '/admin.php',
        '/wp-admin',
        'web.config'
    ];

    if (blocked.includes(path) || path.endsWith('.env')) {
        return res.status(403).json({
            success: false,
            errcode: 403,
            message: "Accès refusé."
        });
    }
    next();
});

if (isRateLimitEnabled) {
    app.use(globalLimiter);

    // Rate limit strict sur les routes d'auth
    app.use("/login", authLimiter);
    app.use("/register", authLimiter);
    app.use("/forgot-password", passwordResetLimiter);
} else {
    console.log("🟡 Rate limiting désactivé en mode développement");
}

app.locals.legal = require("./legalInfo");
app.use("/", require("./router/legal"));
app.use("/", apiRouter);

// Les erreurs de parsing JSON doivent rester des erreurs client, pas des 500.
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            errcode: 400,
            message: "JSON malformé."
        });
    }
    return next(err);
});

// ──────────────────────────────────────────────
// Gestion des erreurs 404 — Route non trouvée
// ──────────────────────────────────────────────
app.use((req, res, next) => {
    if (req.originalUrl.startsWith("/api") || req.xhr || req.headers.accept?.includes("json")) {
        return res.status(404).json({
            success: false,
            errcode: 404,
            message: `Route introuvable : ${req.method} ${req.originalUrl}`
        });
    }
    // Rendu EJS si la vue 404 existe, sinon fallback HTML
    res.status(404).render("404", { url: req.originalUrl }, (err) => {
        if (err) {
            return res.status(404).send(`
                <div style="font-family:sans-serif;text-align:center;padding:4rem;">
                    <h1>404 — Page introuvable</h1>
                    <p>La page <code>${req.originalUrl}</code> n'existe pas.</p>
                    <a href="/">← Retour à l'accueil</a>
                </div>
            `);
        }
    });
});

// ──────────────────────────────────────────────
// Gestion globale des erreurs 500
// ──────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error("🔴 Erreur serveur :", err.stack || err.message);

    if (req.originalUrl.startsWith("/api") || req.xhr || req.headers.accept?.includes("json")) {
        return res.status(500).json({
            success: false,
            errcode: 500,
            message: process.env.NODE_ENV === "development"
                ? err.message
                : "Une erreur interne est survenue. Veuillez réessayer."
        });
    }

    res.status(500).send(`
        <div style="font-family:sans-serif;text-align:center;padding:4rem;">
            <h1>500 — Erreur serveur</h1>
            <p>Une erreur inattendue s'est produite.</p>
            <a href="/">← Retour à l'accueil</a>
        </div>
    `);
});

// ──────────────────────────────────────────────
// Démarrage du serveur
// ──────────────────────────────────────────────
const server = scriptRun(port);

if (process.env.NODE_ENV === "development") {
    console.log("🟡 Mode développement activé");
    console.log("📡 Port :", port);
    console.log("🗄️  Database :", db.readyState === 1 ? "MongoDB connecté" : "MongoDB en attente");
} else if (process.env.NODE_ENV === "production") {
    console.log("🟢 Mode production activé");
    console.log("📡 Port :", port);
    console.log("🗄️  Database :", db.readyState === 1 ? "MongoDB connecté" : "MongoDB en attente");
}

// ──────────────────────────────────────────────
// Arrêt propre (SIGTERM envoyé par Docker / systemd, SIGINT par Ctrl+C)
// ──────────────────────────────────────────────
const gracefulShutdown = (signal) => {
    console.log(`\n${signal} reçu — arrêt propre en cours…`);

    // 1. Ne plus accepter de nouvelles connexions
    server.close(() => {
        console.log("HTTP server fermé.");

        // 2. Fermer la connexion MongoDB
        db.close().then(() => {
            console.log("MongoDB déconnecté proprement.");
            process.exit(0);
        }).catch((err) => {
            console.error("Erreur fermeture MongoDB :", err.message);
            process.exit(1);
        });
    });

    // Forcer la sortie si le serveur ne se ferme pas dans les 8 secondes
    setTimeout(() => {
        console.error("Timeout arrêt propre — sortie forcée.");
        process.exit(1);
    }, 8000).unref();
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT",  () => gracefulShutdown("SIGINT"));
