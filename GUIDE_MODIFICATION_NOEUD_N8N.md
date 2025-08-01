# Comment Modifier l'URL dans votre Nœud n8n "Appeler SHIVA"

## Étapes de Modification

### 1. Ouvrir le Nœud
- Dans votre workflow n8n ouvert
- Cliquez sur le nœud "Appeler SHIVA" (celui qui a l'erreur)

### 2. Modifier l'URL
- Dans l'onglet "Parameters" du nœud
- Dans le champ "URL", remplacez :
  ```
  http://172.31.66.98:5000/api/explore-google-sheet
  ```
  Par :
  ```
  http://localhost:5000/api/explore-google-sheet
  ```

### 3. Vérifier les Autres Paramètres
Assurez-vous que les autres champs sont corrects :
- **Request Method** : POST
- **Response Format** : JSON
- **Headers** : 
  - Key: `Content-Type`
  - Value: `application/json`

### 4. Configuration du Body
Dans la section Body/Parameters :
```json
{
  "spreadsheetId": "{{ $json.spreadsheetId }}",
  "accessToken": "{{ $credentials.googleSheetsOAuth2Api.oauthTokenData.access_token }}"
}
```

### 5. Sauvegarder
- Cliquez sur "Execute node" ou le bouton de sauvegarde
- Fermez la fenêtre de configuration du nœud

## Alternative : URL Publique Replit
Si `localhost:5000` ne fonctionne pas, utilisez l'URL publique Replit :
1. Allez dans l'onglet "Webview" de votre Replit
2. Copiez l'URL qui apparaît (format: `https://[hash].replit.app`)
3. Utilisez : `https://[hash].replit.app/api/explore-google-sheet`

## Test après Modification
1. Cliquez sur "Execute workflow" dans n8n
2. Ou envoyez des données au webhook pour déclencher le workflow
3. Vérifiez que le nœud "Appeler SHIVA" passe au statut "Success"

L'URL `localhost:5000` devrait fonctionner car votre n8n et SHIVA sont sur la même machine locale.