// Crée un utilisateur dédié à l'application avec droits limités sur souflydev.
// Exécuté automatiquement par MongoDB au premier démarrage du container.
db = db.getSiblingDB("souflydev");
db.createUser({
    user: process.env.MONGO_APP_USER || "soufly_app",
    pwd:  process.env.MONGO_APP_PASS,
    roles: [{ role: "readWrite", db: "souflydev" }]
});
