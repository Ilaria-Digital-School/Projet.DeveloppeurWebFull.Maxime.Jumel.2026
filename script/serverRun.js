const cookieParser = require("cookie-parser");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const express = require("express");
const app = express();
const config = require("../config");
const port = config.port;
const path = require("path");
const fs = require("fs");
const chalk = require("chalk");
const { exposeCookieConsent, router: cookieRouter } = require("../middleware/cookieManager");
const { securityHeaders } = require("../middleware/securityHeaders");
const { enforceAccountStatus } = require("../middleware/authMiddleware");
const NativeServer = require("../classe/httpServer");

const sessionSecret = config.session?.secret || process.env.SESSION_SECRET;
if (!sessionSecret) {
    throw new Error("SESSION_SECRET doit être défini pour sécuriser les sessions et les cookies.");
}

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));
const publicDir = path.join(__dirname, "../public");
// Sert l'image depuis public/ si elle y existe, sinon depuis le domaine d'assets.
app.locals.assetUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return value;
    if (/^(?:data:|https?:|\/\/)/i.test(value)) return value;
    const relative = value.replace(/^\/+/, "");
    const localFile = path.resolve(publicDir, relative);
    if (localFile.startsWith(publicDir + path.sep) && fs.existsSync(localFile)) {
        return `/${relative}`;
    }
    return `https://assets.souflyhub.dev/${relative}`;
};

const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "soufly.sid";
// Les middlewares qui doivent supprimer le cookie de session le retrouvent ici.
app.set("sessionCookieName", SESSION_COOKIE_NAME);


app.disable("x-powered-by");
app.use(securityHeaders);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../public"), {
    maxAge: process.env.NODE_ENV === "production" ? "1d" : 0,
    etag: true,
    lastModified: true
}));

const cookieMiddleware = cookieParser(sessionSecret);
const sessionMiddleware = session({
    name: SESSION_COOKIE_NAME,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: process.env.NODE_ENV === "production"
        ? MongoStore.create({
            mongoUrl: process.env.MONGO_URL || process.env.MONGODB_URI,
            ttl: 60 * 60,
            touchAfter: 24 * 3600
          })
        : undefined,
    cookie: {
        maxAge: 60 * 60 * 1000,
        httpOnly: true,
        secure: "auto",
        sameSite: "lax",
        path: "/"
    }
});
app.use(cookieMiddleware);
app.use(sessionMiddleware);

// Couture immediate : un compte banni perd l'acces sur la requete suivante,
// partout (pages ET API), et sa session est detruite cote serveur.
// Doit rester avant le routeur et apres express.static pour ne pas
// imposer un acces Mongo sur les fichiers statiques.
app.use(enforceAccountStatus);

app.use(exposeCookieConsent);
app.use("/api/cookies", cookieRouter);

// ──────────────────────────────────────────────
// security.txt (RFC 9116) — canal de signalement
// ──────────────────────────────────────────────
const SECURITY_TXT = [
    `Contact: mailto:${process.env.SECURITY_CONTACT_EMAIL || "security@souflyhub.fr"}`,
    "Preferred-Languages: fr, en",
    "Canonical: /.well-known/security.txt",
    "Expires: 2027-12-31T23:59:59.000Z"
].join("\n");

const sendSecurityTxt = (req, res) => res.type("text/plain").send(SECURITY_TXT);
app.get("/.well-known/security.txt", sendSecurityTxt);
app.get("/security.txt", sendSecurityTxt);

const scriptRun = (portToUse = port) => {
    // Serveur http natif en façade : route "/" écrite à la main, le reste via Express.
    // La route native contourne les limiteurs Express (app.js) : elle a donc le sien,
    // avec un handler qui répond en http pur (pas de res.status / res.json).
    const guard = process.env.NODE_ENV === "development" ? null : require("express-rate-limit").rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 300,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            res.writeHead(429, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Trop de requêtes. Veuillez réessayer dans quelques minutes.");
        }
    });
    const native = new NativeServer(app, { cookieParser: cookieMiddleware, session: sessionMiddleware, guard });
    const server = native.listen(portToUse, () => {
        console.log(chalk.green(`🟢=> Server running on http://localhost:${portToUse}`));
    });
    
    return server;
};

module.exports = { port, scriptRun, app, cookieParser };
