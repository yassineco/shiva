# Correction de l'Erreur n8n - "Cannot read properties of undefined"

## Problème Identifié
Le nœud "Préparer Payload" cherche `$json.GOOGLE_OAUTH_TOKEN` qui n'existe pas dans les données du webhook.

## Solution : Corriger le Nœud "Préparer Payload"

### 1. Cliquez sur le nœud "Préparer Payload"
### 2. Vérifiez le code/configuration
Le nœud essaie probablement d'accéder à :
```javascript
$json.GOOGLE_OAUTH_TOKEN  // ❌ Cette propriété n'existe pas
```

### 3. Remplacez par des données de test fixes
Dans le nœud "Préparer Payload", utilisez :
```javascript
{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "accessToken": "test_access_token_for_demo"
}
```

### 4. Alternative : Corriger la Source de Données
Si vous voulez utiliser de vraies données du webhook, assurez-vous que le webhook reçoit :
```json
{
  "spreadsheetId": "votre_sheet_id",
  "GOOGLE_OAUTH_TOKEN": "votre_token_oauth"
}
```

## Solution Rapide pour Tester
1. **Désactivez temporairement le nœud "Préparer Payload"**
2. **Connectez directement Webhook → Appeler SHIVA**
3. **Dans "Appeler SHIVA", utilisez des valeurs fixes** :
   ```json
   {
     "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
     "accessToken": "test_token"
   }
   ```

Cela permettra de tester si SHIVA répond correctement, même avec des données de test.