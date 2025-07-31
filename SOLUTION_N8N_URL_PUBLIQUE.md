# Solution Définitive - n8n Local vers Replit

## Problème Résolu
L'IP interne `172.31.66.98` n'est pas accessible depuis votre réseau local.

## Solution : URL Publique Replit

### 1. Trouver l'URL Publique
Dans l'interface Replit :
- Cliquez sur l'onglet "Webview" ou "Preview"
- L'URL publique apparaîtra automatiquement
- Format : `https://[hash-unique].replit.app`

### 2. Configuration n8n
Dans votre nœud "Appeler SHIVA" :
```
URL: https://[hash-unique].replit.app/api/explore-google-sheet
Method: POST
Headers: Content-Type: application/json
```

### 3. Alternative Temporaire
Si l'URL publique n'apparaît pas encore, utilisez :
```
https://workspace-hayfyassine.repl.co/api/explore-google-sheet
```

### 4. Test de Connectivité
Depuis votre machine locale :
```bash
curl -X POST https://[URL-PUBLIQUE]/api/explore-google-sheet \
-H "Content-Type: application/json" \
-d '{"spreadsheetId":"test","accessToken":"test"}'
```

L'URL publique Replit sera accessible mondialement, y compris depuis votre n8n local.