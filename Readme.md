# Todo API - Exercice 2.1

API REST pour gérer une liste de tâches (stockage en mémoire).

## Technologies
- Node.js + Express
- `uuid` pour les IDs
- Stockage en mémoire (tableau)

## Installation

```bash
# Installer les dépendances
npm install

# Démarrer le serveur
npm start

# Ou en mode développement avec nodemon
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

## Endpoints

### 1. Récupérer toutes les tâches
```
GET /api/tasks
```

### 2. Récupérer une tâche par ID
```
GET /api/tasks/:id
```

### 3. Créer une nouvelle tâche
```
POST /api/tasks
Content-Type: application/json

{
  "title": "Faire les courses",
  "description": "Acheter du pain et du lait",
  "completed": false,
  "priority": "high",
  "dueDate": "2025-10-25"
}
```

### 4. Mettre à jour une tâche
```
PUT /api/tasks/:id
Content-Type: application/json

{
  "completed": true,
  "priority": "low"
}
```

### 5. Supprimer une tâche
```
DELETE /api/tasks/:id
```

## Structure d'une tâche
```json
{
  "id": "uuid",
  "title": "Faire les courses",
  "description": "Acheter du pain et du lait",
  "completed": false,
  "priority": "high",
  "dueDate": "2025-10-25",
  "createdAt": "2025-10-21T10:00:00Z"
}
```

## Validation des données

- **title** : requis (string non vide) pour POST
- **description** : optionnel (string)
- **completed** : optionnel (boolean, défaut: false)
- **priority** : optionnel (low | medium | high, défaut: medium)
- **dueDate** : optionnel (format ISO ou YYYY-MM-DD)

## Gestion des erreurs

- **400** : Données invalides
- **404** : Ressource non trouvée
- **500** : Erreur serveur

## Exemples avec curl

```bash
# Récupérer toutes les tâches
curl http://localhost:3000/api/tasks

# Créer une tâche
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Nouvelle tâche","priority":"high"}'

# Mettre à jour une tâche
curl -X PUT http://localhost:3000/api/tasks/[ID] \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Supprimer une tâche
curl -X DELETE http://localhost:3000/api/tasks/[ID]
```

## Tests avec Postman

Importez le fichier `Todo_API.postman_collection.json` dans Postman pour tester tous les endpoints.

La collection inclut :
- Tests de tous les endpoints CRUD
- Tests des erreurs (400, 404)
- Exemples de requêtes valides et invalides

## Déploiement sur GitHub

```bash
# Initialiser le repository Git
git init

# Ajouter tous les fichiers
git add .

# Créer le premier commit
git commit -m "Initial commit - Todo API REST"

# Ajouter le repository distant
git remote add origin https://github.com/votre-username/todo-api-rest.git

# Pousser le code
git push -u origin main
```

## Auteur
Oumazize
