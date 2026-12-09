/**
 * Seed script — catégories et articles du blog.
 *
 * Usage :
 *   node script/seed-blog.js           → insère les entrées manquantes (idempotent)
 *   node script/seed-blog.js --reset   → supprime tout et réinsère depuis zéro
 *
 * Pour ajouter du contenu, éditez les tableaux CATEGORIES et ARTICLES ci-dessous.
 * Chaque article référence une catégorie par son champ `categoryName`.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Article  = require("../models/Article");

const MONGO_URL = process.env.MONGO_URL || process.env.MONGODB_URI;
const RESET     = process.argv.includes("--reset");

// ─────────────────────────────────────────────────────────────────────────────
// 1. CATÉGORIES
//    Champs requis : name, description, icon (nom d'icône bootstrap-icons)
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORIES = [
    {
        name: "Développement Web",
        description: "Articles sur le développement front-end, back-end, les frameworks et les bonnes pratiques de code.",
        icon: "bi-code-slash"
    },
    {
        name: "Performance & Optimisation",
        description: "Conseils pour améliorer la vitesse, le SEO technique et l'expérience utilisateur de vos applications.",
        icon: "bi-speedometer2"
    },
    {
        name: "Stratégie Digitale",
        description: "Réflexions sur la présence en ligne, le marketing digital, le branding et la croissance des produits numériques.",
        icon: "bi-graph-up-arrow"
    },
    {
        name: "Outils & Productivité",
        description: "Sélection d'outils, extensions, workflows et astuces pour développer plus vite et mieux.",
        icon: "bi-tools"
    },
    {
        name: "Sécurité Web",
        description: "Bonnes pratiques, vulnérabilités courantes et guides pour sécuriser vos applications et données.",
        icon: "bi-shield-lock"
    }
];

// ─────────────────────────────────────────────────────────────────────────────
// 2. ARTICLES
//    Champs requis : categoryName, title, slogan, description, image
//    Champ optionnel : date (par défaut : date du jour)
//
//    image → URL Unsplash ou chemin local (/uploads/blog/mon-image.jpg)
// ─────────────────────────────────────────────────────────────────────────────
const ARTICLES = [
    // ── Développement Web ──────────────────────────────────────────────────
    {
        categoryName: "Développement Web",
        title: "Node.js en production : les erreurs à éviter",
        slogan: "Passez de l'environnement local à un déploiement robuste sans mauvaises surprises.",
        description: `Déployer une application Node.js en production est une étape critique que beaucoup de développeurs sous-estiment. Entre la gestion des variables d'environnement, le clustering, les logs et la supervision des processus, les pièges sont nombreux.

Dans cet article, nous passons en revue les erreurs les plus fréquentes rencontrées lors du passage en production : ne pas utiliser PM2 ou un gestionnaire de processus, oublier de désactiver le mode debug, négliger la rotation des logs, ou encore exposer des stack traces dans les réponses HTTP.

Nous verrons également comment structurer correctement votre fichier .env, séparer les configurations par environnement, et mettre en place un système de healthcheck pour votre infrastructure. L'objectif est de vous donner une checklist actionnable pour chaque déploiement.`,
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
        date: "15/11/2024"
    },
    {
        categoryName: "Développement Web",
        title: "EJS vs Handlebars : quel moteur de template choisir ?",
        slogan: "Comparatif pratique pour choisir le bon moteur selon votre projet Express.",
        description: `Les moteurs de template côté serveur restent très pertinents pour les applications web classiques. EJS et Handlebars sont deux des solutions les plus populaires dans l'écosystème Node.js / Express, mais leurs philosophies diffèrent radicalement.

EJS privilégie la liberté : on écrit du JavaScript directement dans les vues. Handlebars, au contraire, impose une séparation stricte entre logique et présentation via des helpers.

Cet article compare les deux approches sur des critères concrets : syntaxe, courbe d'apprentissage, performances, intégration avec Express, support des layouts et partials, et maintenabilité sur le long terme. Nous concluons avec une recommandation selon la taille et le type de projet.`,
        image: "https://images.unsplash.com/photo-1587620962725-abab19836100?w=800&q=80",
        date: "02/12/2024"
    },

    // ── Performance & Optimisation ─────────────────────────────────────────
    {
        categoryName: "Performance & Optimisation",
        title: "Core Web Vitals : guide complet pour les développeurs",
        slogan: "Comprendre et améliorer LCP, FID et CLS pour booster votre score Google.",
        description: `Depuis que Google a intégré les Core Web Vitals à son algorithme de ranking, l'optimisation des performances est devenue un enjeu SEO direct. Mais derrière les acronymes LCP, FID et CLS se cachent des problèmes très concrets que chaque développeur front-end peut corriger.

Le Largest Contentful Paint mesure le temps de chargement de l'élément principal de la page. Le First Input Delay capture la réactivité lors des premières interactions. Le Cumulative Layout Shift évalue la stabilité visuelle pendant le chargement.

Nous détaillons dans cet article les causes les plus fréquentes de mauvais scores, les outils de mesure (Lighthouse, PageSpeed Insights, Chrome DevTools), et les techniques d'optimisation : lazy loading, préchargement des polices, réservation d'espace pour les images, et réduction du JavaScript bloquant.`,
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
        date: "20/11/2024"
    },
    {
        categoryName: "Performance & Optimisation",
        title: "Optimiser MongoDB : index, agrégations et requêtes lentes",
        slogan: "Identifiez et corrigez les requêtes qui ralentissent votre application.",
        description: `Une base MongoDB mal optimisée peut rapidement devenir le goulot d'étranglement de toute votre stack. Pourtant, la plupart des problèmes de performance se résolvent avec quelques ajustements ciblés.

Cet article explore les techniques essentielles : comment créer les bons index (simples, composés, sparse), comment utiliser explain() pour diagnostiquer une requête lente, et comment profiler votre base avec le Database Profiler.

Nous abordons aussi les pièges courants dans Mongoose : les requêtes N+1, l'abus de populate(), les projections manquantes et les boucles await en série. Des patterns concrets et du code sont fournis pour chaque point, ainsi qu'une section sur la surveillance continue via Atlas Performance Advisor.`,
        image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80",
        date: "08/01/2025"
    },

    // ── Stratégie Digitale ─────────────────────────────────────────────────
    {
        categoryName: "Stratégie Digitale",
        title: "Construire sa présence en ligne en tant que développeur indépendant",
        slogan: "Portfolio, réseaux, contenu : la stratégie complète pour attirer des clients.",
        description: `Être un bon développeur ne suffit plus pour trouver des clients en tant que freelance. La visibilité en ligne est devenue un levier incontournable, et elle se construit de manière méthodique.

Cet article pose les bases d'une stratégie de présence digitale efficace pour les développeurs indépendants : créer un portfolio qui montre des résultats concrets (et pas seulement des technologies), optimiser son profil LinkedIn, publier du contenu technique qui démontre l'expertise, et utiliser GitHub comme vitrine de code.

Nous parlons aussi du référencement local pour les freelances qui ciblent une zone géographique, de l'importance des témoignages clients, et de comment transformer un projet personnel en étude de cas convaincante.`,
        image: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80",
        date: "14/12/2024"
    },
    {
        categoryName: "Stratégie Digitale",
        title: "Le brief client : comment poser les bonnes questions dès le départ",
        slogan: "Évitez les malentendus et les dépassements de budget avec un brief structuré.",
        description: `La majorité des projets web qui échouent ou dépassent leur budget ont un point commun : un brief initial flou. Poser les bonnes questions au client dès la première réunion est une compétence qui s'apprend et qui fait toute la différence.

Dans cet article, nous proposons un framework de brief en 5 étapes : définir le contexte et les objectifs business, identifier la cible et ses attentes, lister les fonctionnalités must-have vs nice-to-have, clarifier les contraintes techniques et budgétaires, et établir un calendrier réaliste.

Nous incluons un template de brief téléchargeable, des exemples de questions à poser et les red flags à détecter chez un client pour anticiper les projets problématiques avant même de signer.`,
        image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80",
        date: "29/11/2024"
    },

    // ── Outils & Productivité ──────────────────────────────────────────────
    {
        categoryName: "Outils & Productivité",
        title: "Les extensions VS Code indispensables en 2025",
        slogan: "Un tour d'horizon des extensions qui accélèrent vraiment votre workflow.",
        description: `VS Code est devenu l'éditeur de référence pour la majorité des développeurs web. Mais avec plus de 50 000 extensions disponibles sur le marketplace, il est facile de passer à côté des vrais gems.

Cet article recense les extensions qui apportent un gain de productivité mesurable : Prettier pour le formatage automatique, ESLint pour la qualité du code, GitLens pour l'historique git inline, Thunder Client comme alternative légère à Postman, et Error Lens pour afficher les erreurs directement dans le code.

Nous couvrons aussi des extensions moins connues mais très utiles : Todo Tree pour gérer les commentaires TODO, Path Intellisense pour l'autocomplétion des chemins, et Peacock pour coloriser les fenêtres de différents projets. Chaque extension est présentée avec un cas d'usage concret.`,
        image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80",
        date: "05/01/2025"
    },

    // ── Sécurité Web ───────────────────────────────────────────────────────
    {
        categoryName: "Sécurité Web",
        title: "OWASP Top 10 : les failles à connaître absolument",
        slogan: "Un guide pratique sur les 10 vulnérabilités web les plus critiques.",
        description: `L'OWASP Top 10 est la référence mondiale en matière de sécurité applicative. Cette liste des 10 risques les plus critiques est mise à jour régulièrement et constitue la base de tout audit de sécurité sérieux.

Cet article passe en revue chaque catégorie avec des exemples concrets et du code vulnérable vs sécurisé : les injections SQL et NoSQL, les failles d'authentification brisée, l'exposition de données sensibles, les failles XXE, les mauvaises configurations de sécurité, le Cross-Site Scripting (XSS), la désérialisation non sécurisée, l'utilisation de composants avec des vulnérabilités connues, et les insuffisances de journalisation.

Pour chaque faille, nous proposons une contre-mesure applicable immédiatement dans une application Node.js / Express, avec des références vers les bibliothèques recommandées.`,
        image: "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=800&q=80",
        date: "10/12/2024"
    }
];

// ─────────────────────────────────────────────────────────────────────────────
// Exécution
// ─────────────────────────────────────────────────────────────────────────────
async function seed() {
    if (!MONGO_URL) {
        console.error("MONGO_URL ou MONGODB_URI manquant dans le .env");
        process.exit(1);
    }

    await mongoose.connect(MONGO_URL);
    console.log("Connecté à MongoDB\n");

    if (RESET) {
        await Promise.all([Category.deleteMany({}), Article.deleteMany({})]);
        console.log("Base vidée (--reset)\n");
    }

    // Catégories
    const catMap = {};
    for (const cat of CATEGORIES) {
        const existing = await Category.findOne({ name: cat.name })
            .collation({ locale: "fr", strength: 2 });
        if (existing) {
            catMap[cat.name] = existing;
            console.log(`  [skip] Catégorie : ${cat.name}`);
        } else {
            catMap[cat.name] = await Category.create(cat);
            console.log(`  [+]    Catégorie : ${cat.name}`);
        }
    }

    console.log();

    // Articles
    let created = 0;
    let skipped = 0;
    for (const art of ARTICLES) {
        const cat = catMap[art.categoryName];
        if (!cat) {
            console.warn(`  [warn] Catégorie introuvable pour « ${art.title} »`);
            continue;
        }
        const existing = await Article.findOne({ title: art.title });
        if (existing) {
            console.log(`  [skip] Article : ${art.title}`);
            skipped++;
            continue;
        }
        const { categoryName, ...fields } = art;
        await Article.create({ ...fields, category: cat._id });
        console.log(`  [+]    Article : ${art.title}`);
        created++;
    }

    console.log(`\nSeed terminé — ${created} article(s) créé(s), ${skipped} ignoré(s).`);
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error(err);
    process.exit(1);
});
