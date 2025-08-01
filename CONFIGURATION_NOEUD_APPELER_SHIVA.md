# Configuration du Nœud "Appeler SHIVA"

## Configuration Actuelle (qui ne fonctionne pas)
- URL: `http://172.31.66.98:5000/api/explore-google-sheet` ❌

## Configuration Correcte

### Étapes pour Modifier le Nœud "Appeler SHIVA" :

1. **Cliquez sur le nœud "Appeler SHIVA"** (le 3ème nœud avec l'icône globe)

2. **Dans l'onglet "Parameters"**, modifiez :
   - **URL** : Remplacez par `http://localhost:5000/api/explore-google-sheet`
   - **Method** : POST (ne pas changer)
   - **Response Format** : JSON (ne pas changer)

3. **Headers** (vérifiez qu'il y a) :
   ```
   Name: Content-Type
   Value: application/json
   ```

4. **Body/Parameters** :
   - Utilisez les données préparées par le nœud "Préparer Payload"
   - Format JSON :
   ```json
   {
     "spreadsheetId": "{{ $json.spreadsheetId }}",
     "accessToken": "{{ $json.accessToken }}"
   }
   ```

## Alternative si localhost ne fonctionne pas

Si `localhost:5000` ne marche pas, utilisez l'URL publique Replit :
- Ouvrez l'onglet "Webview" dans Replit SHIVA
- Copiez l'URL publique qui apparaît (format: `https://[hash].replit.app`)
- Utilisez : `https://[hash].replit.app/api/explore-google-sheet`

## Test après Modification

1. Sauvegardez la configuration du nœud
2. Cliquez sur "Execute workflow" 
3. Ou envoyez des données au webhook pour tester

Le nœud "Appeler SHIVA" devrait maintenant réussir à contacter l'API SHIVA.