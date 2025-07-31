# Guide d'Exploration Google Sheets - SHIVA

## Vue d'ensemble

L'endpoint `POST /api/explore-google-sheet` permet d'explorer dynamiquement les Google Sheets et de créer automatiquement des tables PostgreSQL correspondantes dans SHIVA.

## Fonctionnalités

### 🔍 Exploration Automatique
- **Détection des onglets** : Analyse tous les onglets du spreadsheet
- **Analyse des colonnes** : Lecture des entêtes et inférence des types de données
- **Types supportés** : `TEXT`, `INTEGER`, `FLOAT`, `DATE`, `TIMESTAMP`

### 🗄️ Gestion PostgreSQL Automatique
- **Création de tables** : Tables nommées `import_nomonglet` (ex: `import_atlas`)
- **Modification de tables** : Ajout automatique des colonnes manquantes
- **Sécurité** : Protection contre l'injection SQL avec `sanitizeSQLName()`

## Configuration n8n

### Structure du Workflow
1. **Trigger HTTP** : Déclenchement du workflow
2. **Code Node** : Préparation des données d'authentification
3. **HTTP Request** : Appel vers SHIVA
4. **Google Sheets Node** : Récupération optionnelle des données
5. **Message final** : Confirmation du traitement

### Payload Requis
```json
{
  "spreadsheetId": "1ABC123DEF456GHI789JKL",
  "accessToken": "ya29.a0AfH6SMC..."
}
```

## Utilisation de l'API

### Endpoint
- **URL** : `POST /api/explore-google-sheet`
- **Content-Type** : `application/json`
- **Authentification** : Token OAuth2 Google dans le payload

### Exemple de Requête
```bash
curl -X POST http://localhost:5000/api/explore-google-sheet \
  -H "Content-Type: application/json" \
  -d '{
    "spreadsheetId": "votre_spreadsheet_id",
    "accessToken": "votre_access_token_oauth2"
  }'
```

### Réponse de Succès
```json
{
  "success": true,
  "message": "Exploration terminée avec succès",
  "modifiedTables": ["import_atlas", "import_palmier"],
  "results": [
    {
      "sheetName": "Atlas",
      "tableName": "import_atlas",
      "action": "created",
      "columns": 12,
      "columnDetails": [
        {
          "originalName": "Site Name",
          "sqlName": "site_name",
          "dataType": "TEXT"
        }
      ]
    }
  ],
  "summary": {
    "totalSheets": 3,
    "processedSheets": 3,
    "modifiedTables": 2
  }
}
```

## Fonctionnalités Techniques

### Nettoyage des Noms SQL
```typescript
function sanitizeSQLName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^[0-9]/, '_$&')
    .substring(0, 63); // Limite PostgreSQL
}
```

### Inférence des Types
- **Nombres entiers** : `INTEGER`
- **Nombres décimaux** : `FLOAT`
- **Dates** : `DATE` (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY)
- **Timestamps** : `TIMESTAMP` (contient T et :)
- **Par défaut** : `TEXT`

### Gestion des Tables Existantes
1. **Vérification d'existence** : Requête sur `information_schema.tables`
2. **Comparaison des colonnes** : Analyse des colonnes existantes
3. **Ajout sélectif** : `ALTER TABLE` pour les nouvelles colonnes uniquement

## Structure des Tables Créées

### Colonnes Automatiques
- `id` : `SERIAL PRIMARY KEY`
- `imported_at` : `TIMESTAMP DEFAULT CURRENT_TIMESTAMP`
- Colonnes détectées dans le sheet avec types inférés

### Exemple de Table Créée
```sql
CREATE TABLE import_atlas (
  id SERIAL PRIMARY KEY,
  site_name TEXT,
  activity_name TEXT,
  budget FLOAT,
  chiffre_affaires FLOAT,
  date_rapport DATE,
  imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Gestion des Erreurs

### Erreurs de Validation
- **400** : Données manquantes ou invalides
- **Format requis** : `spreadsheetId` et `accessToken` obligatoires

### Erreurs Google API
- **401** : Token d'accès invalide ou expiré
- **403** : Permissions insuffisantes sur le spreadsheet
- **404** : Spreadsheet introuvable

### Erreurs PostgreSQL
- **500** : Erreur de connexion à la base
- **Log détaillé** : Toutes les erreurs SQL sont loggées

## Sécurité

### Protection SQL
- **Noms nettoyés** : Fonction `sanitizeSQLName()` pour tous les noms
- **Requêtes paramétrées** : Utilisation de `$1`, `$2` pour éviter l'injection
- **Validation des entrées** : Schéma Zod pour les données d'entrée

### Authentification
- **OAuth2 Google** : Token d'accès valide requis
- **Permissions** : Lecture seule sur les spreadsheets
- **Expiration** : Gestion des tokens expirés

## Limites Techniques

### Contraintes Google Sheets
- **Plage analysée** : A1:Z100 maximum
- **Échantillonnage** : 5 lignes pour l'inférence de type
- **Quotas API** : Respecter les limites Google Sheets API

### Contraintes PostgreSQL
- **Noms de colonnes** : 63 caractères maximum
- **Types supportés** : TEXT, INTEGER, FLOAT, DATE, TIMESTAMP
- **Tables** : Préfixe `import_` obligatoire

## Intégration avec SHIVA

### Workflow Complet
1. **n8n** déclenche l'exploration du sheet
2. **SHIVA** crée/modifie les tables PostgreSQL
3. **n8n** peut ensuite importer les données dans les tables créées
4. **SHIVA** traite les données pour les KPIs

### Cas d'Usage
- **Import de nouvelles sources** : Création automatique de tables
- **Évolution des sheets** : Ajout de colonnes sans intervention
- **Migration de données** : Structure adaptative aux changements

---

*Guide créé le 31 juillet 2025*
*Version API : explore-google-sheet v1.0*