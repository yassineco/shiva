# Guide de Test - Intégration n8n avec SHIVA

## ✅ Situation Actuelle

Votre webhook n8n est correctement configuré et en écoute sur :
`http://localhost:5678/webhook-test/shiva-explore-trigger`

L'endpoint SHIVA d'exploration Google Sheets est opérationnel :
`http://localhost:5000/api/explore-google-sheet`

## 🔄 Comment Tester l'Intégration Complète

### Option 1 : Test Manuel Simple
Depuis votre terminal local (pas depuis Replit) :

```bash
# Test de déclenchement du webhook n8n
curl -X POST http://localhost:5678/webhook-test/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "sheetName": "Class Data",
  "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'",
  "source": "Test-Manual"
}'
```

### Option 2 : Via Interface n8n
1. Dans votre n8n, allez sur l'onglet "Parameters" du nœud Webhook
2. Cliquez sur "Listen for test event"
3. Dans un autre terminal, exécutez la commande curl ci-dessus
4. Le webhook recevra les données et pourra passer au nœud suivant

### Option 3 : Test Complet avec vraies données
Si vous avez configuré les credentials OAuth2 Google dans n8n :

```bash
curl -X POST http://localhost:5678/webhook-test/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{
  "spreadsheetId": "VOTRE_VRAI_SPREADSHEET_ID",
  "sheetName": "Nom_de_votre_onglet",
  "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'",
  "source": "Test-Production"
}'
```

## 📊 Vérification du Workflow

1. **Webhook reçoit les données** → Votre nœud devrait passer au statut "Success"
2. **Nœud "Appeler SHIVA"** → Devrait appeler l'endpoint d'exploration
3. **Réponse de SHIVA** → Devrait retourner les informations du spreadsheet et confirmer la création de table PostgreSQL

## 🛠️ Configuration du Nœud "Appeler SHIVA"

Dans votre nœud n8n "Appeler SHIVA", utilisez ces paramètres :

- **URL** : `http://localhost:5000/api/explore-google-sheet` (pas l'IP 172.x.x.x)
- **Méthode** : POST
- **Headers** : `Content-Type: application/json`
- **Body** :
```json
{
  "spreadsheetId": "{{ $json.spreadsheetId }}",
  "accessToken": "{{ $credentials.googleSheetsOAuth2Api.oauthTokenData.access_token }}"
}
```

## 🔍 Logs de Debug

Surveillez les logs dans :
- **n8n** : Console de votre workflow
- **SHIVA** : Logs dans l'onglet Console de Replit

Les logs SHIVA montreront :
```
📥 Nouvelle demande d'exploration Google Sheets
🔍 Récupération des onglets du spreadsheet...
✅ Création/modification de la table import_*
```

L'intégration est techniquement prête - il suffit maintenant de tester avec vos vraies données Google Sheets.