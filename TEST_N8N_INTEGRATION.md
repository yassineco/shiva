# Test Intégration n8n → SHIVA - Exploration Google Sheets

## Test Complet de l'Intégration

### 1. Déclenchement du Workflow n8n

Testez votre webhook n8n avec un spreadsheet réel :

```bash
curl -X POST http://localhost:5678/webhook/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "action": "explore"
}'
```

### 2. Configuration n8n Requise

Dans votre workflow n8n, assurez-vous d'avoir :

#### Code Node (préparation)
```javascript
// Récupération des paramètres du webhook
const spreadsheetId = $json.spreadsheetId;

// Token OAuth2 Google (à configurer dans n8n)
const accessToken = $credentials.googleSheetsOAuth2Api.oauthTokenData.access_token;

return [{
  json: {
    spreadsheetId: spreadsheetId,
    accessToken: accessToken
  }
}];
```

#### HTTP Request Node vers SHIVA
- **URL** : `http://localhost:5000/api/explore-google-sheet`
- **Méthode** : POST
- **Headers** : `Content-Type: application/json`
- **Body** : `{{ $json }}`

### 3. Réponse Attendue de SHIVA

Si tout fonctionne, vous devriez recevoir :

```json
{
  "success": true,
  "message": "Exploration terminée avec succès",
  "modifiedTables": ["import_sheet1", "import_data"],
  "results": [
    {
      "sheetName": "Sheet1",
      "tableName": "import_sheet1", 
      "action": "created",
      "columns": 8,
      "columnDetails": [...]
    }
  ],
  "summary": {
    "totalSheets": 2,
    "processedSheets": 2,
    "modifiedTables": 2
  }
}
```

### 4. Vérification PostgreSQL

Les tables PostgreSQL seront créées automatiquement :

```sql
-- Vérifier les tables créées
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'import_%';

-- Structure d'une table exemple
\d import_sheet1;
```

### 5. Configuration OAuth2 Google

Pour obtenir un token d'accès valide dans n8n :

1. **Credentials n8n** : Ajouter "Google Sheets OAuth2 API"
2. **Scopes requis** : `https://www.googleapis.com/auth/spreadsheets.readonly`
3. **Utilisation** : `$credentials.googleSheetsOAuth2Api.oauthTokenData.access_token`

### 6. Gestion des Erreurs

#### Erreur d'authentification (401)
```json
{
  "success": false,
  "error": "Request had invalid authentication credentials"
}
```
**Solution** : Renouveler le token OAuth2 dans n8n

#### Erreur de permissions (403)
```json
{
  "success": false,
  "error": "The caller does not have permission"
}
```
**Solution** : Partager le spreadsheet ou vérifier les permissions

### 7. Logs de Débogage

SHIVA loggera automatiquement :
- 📥 Réception de la demande d'exploration
- 🔍 Récupération des onglets du spreadsheet
- 📋 X onglets trouvés: Sheet1, Data, etc.
- 🔄 Traitement de chaque onglet
- 📊 X colonnes détectées
- ✅ Table créée/modifiée
- ✅ Exploration terminée

### 8. Test avec Spreadsheet Public

Pour tester rapidement, utilisez ce spreadsheet public Google :
- **ID** : `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms`
- **Contenu** : Données exemple avec colonnes variées
- **Permissions** : Lecture publique

---

*Guide de test créé le 31 juillet 2025*
*Endpoints testés : n8n webhook + SHIVA explore-google-sheet*