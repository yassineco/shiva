# Solution Finale n8n Local → SHIVA Replit

## URL à Utiliser dans votre n8n Local

### Option 1: URL Replit Webview (Recommandée)
Copiez l'URL depuis votre navigateur quand vous ouvrez l'application SHIVA, elle ressemble à :
```
https://[unique-id].replit.app/api/explore-google-sheet
```

### Option 2: Test avec l'URL publique visible
Depuis l'interface Replit, cliquez sur "Open in new tab" et copiez l'URL de base, puis ajoutez `/api/explore-google-sheet`

## Configuration n8n Locale

Dans votre nœud "Appeler SHIVA" :
- **URL** : `https://[votre-url-replit].replit.app/api/explore-google-sheet`
- **Méthode** : POST
- **Headers** : `Content-Type: application/json`
- **Authentification** : OAuth2 (pour Google Sheets)

## Test de Connectivité depuis votre Machine

```bash
# Testez d'abord l'URL base depuis votre navigateur
# Puis testez avec curl :
curl -X POST [URL_REPLIT]/api/explore-google-sheet \
-H "Content-Type: application/json" \
-d '{"spreadsheetId":"test","accessToken":"test"}'
```

## Payload n8n Complet

```json
{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "accessToken": "{{ $credentials.googleSheetsOAuth2Api.oauthTokenData.access_token }}"
}
```

## Vérification Rapide

1. **Ouvrez SHIVA** dans un nouvel onglet depuis Replit
2. **Copiez l'URL** de la barre d'adresse 
3. **Ajoutez** `/api/explore-google-sheet` à la fin
4. **Utilisez cette URL** dans votre nœud n8n

La connectivité devrait fonctionner immédiatement avec l'URL publique correcte.