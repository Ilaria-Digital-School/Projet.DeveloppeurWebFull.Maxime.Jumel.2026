db = db.getSiblingDB("souflydev");
db.createUser({
    user: "soufly_app",
    pwd:  "14481931228c745ccc421b2c9112cd10",
    roles: [{ role: "readWrite", db: "souflydev" }]
});
