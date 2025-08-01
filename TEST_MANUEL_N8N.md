# Test Manuel du Workflow n8n

## Solution Simple : Tester le Nœud "Appeler SHIVA" Directement

### Étape 1 : Test du Nœud Individuel
1. **Cliquez sur le nœud "Appeler SHIVA"**
2. **Dans l'onglet "Parameters"**, scrollez vers le bas
3. **Cliquez sur "Execute node"** (bouton en bas à droite)
4. **Ou cliquez sur "Execute this node to view data"**

### Étape 2 : Données de Test
Si le nœud demande des données d'entrée, utilisez :
```json
{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "accessToken": "test_token"
}
```

### Étape 3 : Alternative - Workflow de Test Séparé
Créez un nouveau workflow temporaire :
1. **Nouveau workflow** dans n8n
2. **Ajoutez un nœud "Manual Trigger"**
3. **Connectez-le directement à votre nœud "Appeler SHIVA"**
4. **Configurez les données de test dans Manual Trigger**

### Étape 4 : Forcer l'Exécution
Dans le nœud "Préparer Payload" :
1. **Cliquez dessus**
2. **Ajoutez des données de test manuellement**
3. **Execute node**
4. **Puis testez "Appeler SHIVA"**

## Test Direct depuis Votre Terminal Local

Depuis votre machine (pas Replit) :
```bash
curl -X POST http://localhost:5678/webhook-test/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{"spreadsheetId": "test", "accessToken": "test"}'
```

L'objectif est de voir si SHIVA reçoit l'appel et traite la requête.