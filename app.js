/**
 * server.js
 * API REST minimaliste pour gérer une liste de tâches (TODO list) en mémoire.
 * 
 * Fonctionnalités :
 *  - Récupérer toutes les tâches
 *  - Récupérer une tâche par ID
 *  - Créer une nouvelle tâche
 *  - Mettre à jour une tâche existante
 *  - Supprimer une tâche
 * 
 * Outils utilisés :
 *  - Express : framework Node.js pour créer l'API
 *  - uuid : pour générer des identifiants uniques (UUID)
 */

const express = require('express');         // Import du framework Express
const { v4: uuidv4 } = require('uuid');     // Import de la fonction pour générer un UUID

const app = express();                      // Création de l'application Express
app.use(express.json());                    // Middleware pour lire le corps des requêtes en JSON

const PORT = process.env.PORT || 3000;      // Définition du port d'écoute (variable d'environnement ou 3000 par défaut)

/* ----------------------------------------------------
   STOCKAGE EN MÉMOIRE
   (Les données sont perdues à chaque redémarrage)
   ---------------------------------------------------- */
let tasks = [
  {
    id: uuidv4(),                           // Identifiant unique
    title: "Exemple: Faire les courses",    // Titre de la tâche
    description: "Acheter du pain et du lait", // Description
    completed: false,                       // Statut (false = non terminée)
    priority: "high",                       // Priorité : low | medium | high
    dueDate: "2025-10-25",                  // Date limite
    createdAt: new Date().toISOString()     // Date de création (format ISO)
  }
];

/* ----------------------------------------------------
   VALIDATION DES DONNÉES
   ---------------------------------------------------- */
const validPriorities = ["low", "medium", "high"]; // Liste des priorités valides

/**
 * Vérifie si une chaîne est une date ISO valide
 */
function isValidISODateString(s) {
  if (typeof s !== "string") return false;
  const d = new Date(s);
  return !isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/**
 * Fonction qui vérifie si les champs envoyés dans une requête
 * POST ou PUT sont valides avant de créer ou modifier une tâche.
 *
 * @param {object} payload - Données envoyées dans la requête
 * @param {object} options - Paramètre indiquant si le titre est obligatoire
 * @returns {object} { valid: boolean, errors: string[] }
 */
function validateTaskPayload(payload, { requireTitle = false } = {}) {
  const errors = []; // On stocke ici les messages d’erreurs

  // Vérification du titre
  if (requireTitle && (!payload.title || typeof payload.title !== "string" || payload.title.trim() === "")) {
    errors.push("Le champ 'title' est requis et doit être une chaîne non vide.");
  } else if ("title" in payload && typeof payload.title !== "string") {
    errors.push("Le champ 'title' doit être une chaîne.");
  }

  // Vérification de la description
  if ("description" in payload && typeof payload.description !== "string") {
    errors.push("Le champ 'description' doit être une chaîne.");
  }

  // Vérification du statut (completed)
  if ("completed" in payload && typeof payload.completed !== "boolean") {
    errors.push("Le champ 'completed' doit être un booléen.");
  }

  // Vérification de la priorité
  if ("priority" in payload) {
    if (typeof payload.priority !== "string" || !validPriorities.includes(payload.priority)) {
      errors.push(`Le champ 'priority' doit être l'une des valeurs: ${validPriorities.join(", ")}.`);
    }
  }

  // Vérification de la date limite (dueDate)
  if ("dueDate" in payload) {
    const v = payload.dueDate;
    if (typeof v !== "string") {
      errors.push("Le champ 'dueDate' doit être une chaîne (ex: '2025-10-25').");
    } else {
      const asISO = (() => {
        // Accepte les formats YYYY-MM-DD ou ISO complet
        if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(v + "T00:00:00Z").toISOString().startsWith(v);
        return isValidISODateString(v);
      })();
      if (!asISO) {
        errors.push("Le champ 'dueDate' n'est pas une date ISO valide.");
      }
    }
  }

  // Retour du résultat global
  return { valid: errors.length === 0, errors };
}

/* ----------------------------------------------------
   ROUTES DE L'API
   ---------------------------------------------------- */

/**
 * GET /api/tasks
 * ➜ Retourne la liste complète des tâches
 */
app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

/**
 * GET /api/tasks/:id
 * ➜ Retourne une tâche spécifique par son identifiant
 */
app.get("/api/tasks/:id", (req, res) => {
  const id = req.params.id;                      // Récupération de l'ID dans l'URL
  const task = tasks.find(t => t.id === id);     // Recherche dans le tableau
  if (!task) return res.status(404).json({ error: "Tâche non trouvée." });
  res.json(task);
});

/**
 * POST /api/tasks
 * ➜ Crée une nouvelle tâche
 */
app.post("/api/tasks", (req, res) => {
  try {
    const payload = req.body;                                   // Données envoyées
    const { valid, errors } = validateTaskPayload(payload, { requireTitle: true });
    if (!valid) return res.status(400).json({ errors });         // Si invalides → erreur 400

    // Création de la nouvelle tâche
    const newTask = {
      id: uuidv4(),
      title: payload.title.trim(),
      description: payload.description ? payload.description.trim() : "",
      completed: typeof payload.completed === "boolean" ? payload.completed : false,
      priority: payload.priority ? payload.priority : "medium",
      dueDate: payload.dueDate ? payload.dueDate : null,
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);                // Ajout dans le tableau
    res.status(201).json(newTask);      // Code 201 = créé avec succès
  } catch (err) {
    console.error("POST /api/tasks error:", err);
    res.status(500).json({ error: "Erreur serveur lors de la création de la tâche." });
  }
});

/**
 * PUT /api/tasks/:id
 * ➜ Met à jour une tâche existante (partiellement ou totalement)
 */
app.put("/api/tasks/:id", (req, res) => {
  try {
    const id = req.params.id;
    const payload = req.body;
    const taskIndex = tasks.findIndex(t => t.id === id);  // Recherche de la tâche à modifier

    if (taskIndex === -1) return res.status(404).json({ error: "Tâche non trouvée." });

    const { valid, errors } = validateTaskPayload(payload, { requireTitle: false });
    if (!valid) return res.status(400).json({ errors });

    // Mise à jour uniquement des champs envoyés
    const existing = tasks[taskIndex];
    if ("title" in payload) existing.title = payload.title.trim();
    if ("description" in payload) existing.description = payload.description.trim();
    if ("completed" in payload) existing.completed = payload.completed;
    if ("priority" in payload) existing.priority = payload.priority;
    if ("dueDate" in payload) existing.dueDate = payload.dueDate;

    tasks[taskIndex] = existing;        // Sauvegarde la version modifiée
    res.json(existing);
  } catch (err) {
    console.error("PUT /api/tasks/:id error:", err);
    res.status(500).json({ error: "Erreur serveur lors de la mise à jour de la tâche." });
  }
});

/**
 * DELETE /api/tasks/:id
 * ➜ Supprime une tâche par son identifiant
 */
app.delete("/api/tasks/:id", (req, res) => {
  try {
    const id = req.params.id;
    const initialLen = tasks.length;
    tasks = tasks.filter(t => t.id !== id);           // On garde toutes sauf celle à supprimer
    if (tasks.length === initialLen) {
      return res.status(404).json({ error: "Tâche non trouvée." });
    }
    res.status(204).send();                           // 204 = suppression réussie (aucune réponse)
  } catch (err) {
    console.error("DELETE /api/tasks/:id error:", err);
    res.status(500).json({ error: "Erreur serveur lors de la suppression de la tâche." });
  }
});

/* ----------------------------------------------------
   GESTION DES ERREURS GLOBALES
   ---------------------------------------------------- */

/**
 * Si aucune route ne correspond à la requête → erreur 404
 */
app.use((req, res) => {
  res.status(404).json({ error: "Route non trouvée." });
});

/**
 * Lancement du serveur HTTP sur le port défini
 */
app.listen(PORT, () => {
  console.log(`✅ Serveur Todo API démarré sur le port ${PORT}`);
});
