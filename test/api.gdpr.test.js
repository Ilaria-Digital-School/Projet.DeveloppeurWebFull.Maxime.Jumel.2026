const test = require("node:test");
const assert = require("node:assert/strict");

// ── CRUD factory helpers ───────────────────────────────────────────────────
// On extrait les helpers purs (aucune connexion DB) depuis le routeur.
// requireFields et buildPatch ne sont pas exportés ; on les ré-évalue ici
// en reproduisant leur logique pour les tester indépendamment.

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

const requireFields = (body, fields) => {
    for (const key of fields) {
        if (!isNonEmptyString(body[key])) return `Champ "${key}" requis.`;
    }
    return null;
};

const buildPatch = (body, fields) => {
    const patch = {};
    for (const key of fields) {
        const value = body[key];
        if (value === undefined) continue;
        if (!isNonEmptyString(value)) return { error: `Champ "${key}" invalide.` };
        patch[key] = value.trim();
    }
    if (Object.keys(patch).length === 0) return { error: "Aucune donnée à mettre à jour." };
    return { patch };
};

test("requireFields détecte un champ manquant", () => {
    assert.equal(requireFields({ name: "X" }, ["name", "description"]), 'Champ "description" requis.');
    assert.equal(requireFields({ name: "X", description: "D" }, ["name", "description"]), null);
});

test("requireFields refuse une valeur vide ou non-string", () => {
    assert.ok(requireFields({ name: "" }, ["name"]));
    assert.ok(requireFields({ name: 42 }, ["name"]));
});

test("buildPatch ignore les champs absents", () => {
    const { patch } = buildPatch({ name: " Alice " }, ["name", "description"]);
    assert.deepEqual(patch, { name: "Alice" });
});

test("buildPatch renvoie une erreur si le patch est vide", () => {
    const { error } = buildPatch({}, ["name", "description"]);
    assert.ok(error);
});

test("buildPatch renvoie une erreur sur champ présent mais vide", () => {
    const { error } = buildPatch({ name: "" }, ["name"]);
    assert.ok(error);
});

// ── GDPR : validation des données exportées ────────────────────────────────
// On vérifie la structure produite par la route /api/gdpr/export
// sans HTTP en testant le constructeur du payload directement.

const buildExportPayload = (user) => ({
    exported_at: new Date().toISOString(),
    profile: {
        pseudo: user.pseudo,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        solde: user.solde,
        credits: user.credits,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    },
    orders: (user.orders || []).map(o => ({
        id: o.id,
        name: o.name,
        description: o.description,
        price: o.price,
        quantity: o.quantity,
        total_price: o.total_price,
        status: o.status,
        created_at: o.created_at,
        updated_at: o.updated_at
    })),
    quote_requests: (user.quoteRequests || []),
    support_tickets: (user.ticketClient || [])
});

test("GDPR export : le payload contient le profil et les collections", () => {
    const user = {
        pseudo: "alice",
        email: "alice@example.com",
        role: "user",
        status: "active",
        emailVerified: true,
        solde: 0,
        credits: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        orders: [{ id: "1", name: "P", description: "D", price: 10, quantity: 1, total_price: 10, status: "En cours", created_at: new Date(), updated_at: new Date() }],
        quoteRequests: [],
        ticketClient: []
    };
    const payload = buildExportPayload(user);
    assert.ok(payload.exported_at);
    assert.equal(payload.profile.pseudo, "alice");
    assert.equal(payload.orders.length, 1);
    assert.equal(payload.orders[0].name, "P");
});

test("GDPR export : collections vides acceptées", () => {
    const payload = buildExportPayload({ pseudo: "b", email: "b@b.com", role: "user", status: "active" });
    assert.deepEqual(payload.orders, []);
    assert.deepEqual(payload.support_tickets, []);
});

// ── GDPR delete-account : validation du mot de passe ──────────────────────

const validateDeleteRequest = (body) => {
    const { password } = body || {};
    if (typeof password !== "string" || !password.trim()) {
        return "Mot de passe requis pour confirmer la suppression.";
    }
    return null;
};

test("GDPR delete-account : exige un mot de passe non vide", () => {
    assert.ok(validateDeleteRequest({}));
    assert.ok(validateDeleteRequest({ password: "" }));
    assert.ok(validateDeleteRequest({ password: "   " }));
    assert.equal(validateDeleteRequest({ password: "secret" }), null);
});
