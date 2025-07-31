# Configuration Workflow n8n pour Exploration Google Sheets - SHIVA

## Vue d'ensemble

Ce guide explique comment configurer votre workflow n8n pour utiliser la nouvelle fonctionnalité d'exploration dynamique Google Sheets de SHIVA.

## Workflow n8n Recommandé

### 1. Structure du Workflow

```
[Trigger HTTP] → [Code: Préparation] → [HTTP Request: SHIVA] → [Google Sheets: Import] → [Message: Confirmation]
```

### 2. Configuration des Nœuds

#### Nœud 1: HTTP Request Trigger
- **URL Webhook** : URL générée par n8n
- **Méthode** : GET ou POST
- **Authentification** : Selon vos besoins

#### Nœud 2: Code (Préparation des Données)
```javascript
// Récupération du spreadsheetId depuis l'URL ou paramètres
const spreadsheetId = $input.all()[0].json.spreadsheetId || "ID_PAR_DEFAUT";

// Configuration du token OAuth2 (à adapter selon votre setup)
const accessToken = $secrets.GOOGLE_OAUTH_TOKEN;

// Préparation du payload pour SHIVA
const payload = {
  spreadsheetId: spreadsheetId,
  accessToken: accessToken
};

return [{
  json: payload
}];
```

#### Nœud 3: HTTP Request vers SHIVA
- **Méthode** : POST
- **URL** : `https://votre-domaine-shiva.com/api/explore-google-sheet`
- **Headers** :
  ```json
  {
    "Content-Type": "application/json"
  }
  ```
- **Body** : `{{ $json }}`
- **Options** : Timeout 30s

#### Nœud 4: Traitement de la Réponse
```javascript
// Analyse de la réponse SHIVA
const shivaResponse = $input.all()[0].json;

if (shivaResponse.success) {
  console.log(`✅ Exploration réussie: ${shivaResponse.modifiedTables.length} tables traitées`);
  
  // Préparer les données pour l'import suivant
  return [{
    json: {
      tables: shivaResponse.modifiedTables,
      results: shivaResponse.results,
      spreadsheetId: shivaResponse.spreadsheetId || $("Code").all()[0].json.spreadsheetId
    }
  }];
} else {
  throw new Error(`Erreur SHIVA: ${shivaResponse.error}`);
}
```

#### Nœud 5: Google Sheets (Import des Données)
- **Opération** : Read
- **Document ID** : `{{ $json.spreadsheetId }}`
- **Sheet** : Selon les onglets détectés
- **Range** : A1:Z1000

#### Nœud 6: Insert PostgreSQL (Optionnel)
```javascript
// Insertion des données dans les tables créées par SHIVA
const tables = $input.all()[0].json.tables;
const sheetsData = $("Google Sheets").all()[0].json;

// Logique d'insertion selon vos besoins
// Utiliser les noms de tables retournés par SHIVA
```

## Configuration OAuth2 Google

### Étapes de Configuration
1. **Google Cloud Console** : Créer un projet et activer Sheets API
2. **Credentials OAuth2** : Créer des identifiants pour application web
3. **Scopes nécessaires** :
   ```
   https://www.googleapis.com/auth/spreadsheets.readonly
   ```
4. **Token refresh** : Implémenter la logique de renouvellement

### Variables d'Environnement n8n
```bash
GOOGLE_CLIENT_ID=votre_client_id
GOOGLE_CLIENT_SECRET=votre_client_secret  
GOOGLE_OAUTH_TOKEN=token_access_dynamique
SHIVA_API_URL=https://votre-domaine-shiva.com
```

## Exemple Complet de Payload

### Envoi vers SHIVA
```json
{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "accessToken": "ya29.a0AfH6SMC..."
}
```

### Réponse de SHIVA
```json
{
  "success": true,
  "message": "Exploration terminée avec succès",
  "modifiedTables": ["import_atlas", "import_palmier", "import_marina"],
  "results": [
    {
      "sheetName": "Atlas",
      "tableName": "import_atlas",
      "action": "created",
      "columns": 14,
      "columnDetails": [
        {
          "originalName": "Site Name",
          "sqlName": "site_name", 
          "dataType": "TEXT"
        },
        {
          "originalName": "Budget €",
          "sqlName": "budget_eur",
          "dataType": "FLOAT"
        }
      ]
    }
  ],
  "summary": {
    "totalSheets": 3,
    "processedSheets": 3,
    "modifiedTables": 3
  }
}
```

## Gestion des Erreurs

### Erreurs Courantes et Solutions

#### Erreur 401 - Authentification
```json
{
  "success": false,
  "error": "Request had invalid authentication credentials"
}
```
**Solution** : Vérifier et renouveler le token OAuth2

#### Erreur 403 - Permissions
```json
{
  "success": false, 
  "error": "The caller does not have permission"
}
```
**Solution** : Vérifier les permissions sur le spreadsheet

#### Erreur 404 - Spreadsheet
```json
{
  "success": false,
  "error": "Requested entity was not found"
}
```
**Solution** : Vérifier l'ID du spreadsheet

### Configuration de Retry
```javascript
// Configuration dans le nœud HTTP Request
{
  "retry": {
    "enabled": true,
    "attempts": 3,
    "interval": 1000
  }
}
```

## Workflow Avancé avec Conditions

### Logique Conditionnelle
```javascript
// Vérifier si de nouvelles tables ont été créées
const modifiedTables = $json.modifiedTables || [];

if (modifiedTables.length > 0) {
  // Déclencher l'import des données
  return [{ json: { action: "import_data", tables: modifiedTables } }];
} else {
  // Aucune modification, workflow terminé
  return [{ json: { action: "no_changes", message: "Aucune modification nécessaire" } }];
}
```

### Notifications
```javascript
// Envoi d'une notification Slack/Teams
const message = `🔍 Exploration Google Sheets terminée:
- ${$json.summary.totalSheets} onglets analysés
- ${$json.summary.modifiedTables} tables modifiées
- Tables: ${$json.modifiedTables.join(', ')}`;

return [{ json: { text: message } }];
```

## Bonnes Pratiques

### Sécurité
- **Tokens en variables** : Ne jamais coder en dur les tokens OAuth2
- **HTTPS obligatoire** : Toujours utiliser HTTPS pour les appels API
- **Validation des entrées** : Vérifier les spreadsheetId avant traitement

### Performance
- **Cache des tokens** : Implémenter un cache pour éviter les renouvellements fréquents
- **Limitation des appels** : Respecter les quotas Google Sheets API
- **Traitement asynchrone** : Utiliser des queues pour les gros volumes

### Monitoring
- **Logs détaillés** : Activer les logs pour le debugging
- **Alertes d'erreur** : Configurer des notifications en cas d'échec
- **Métriques** : Suivre les performances et taux de succès

---

*Configuration créée le 31 juillet 2025*
*Compatible avec n8n v1.0+ et SHIVA explore-google-sheet v1.0*