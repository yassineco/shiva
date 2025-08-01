# Test Final du Webhook n8n

## Commande à Exécuter depuis Votre Terminal Local

```bash
curl -X POST http://localhost:5678/webhook-test/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "accessToken": "test_token",
  "source": "Test-Integration"
}'
```

## Ce qui va se passer :

1. **Webhook reçoit les données** → Passe au vert
2. **Appeler SHIVA** → Reçoit les données et appelle l'API SHIVA
3. **Logs SHIVA** → Affiche "📥 Nouvelle demande d'exploration Google Sheets"
4. **Réponse** → Confirme l'exploration et création de table PostgreSQL

## Surveillance des Résultats

**Dans n8n :**
- Le workflow complet s'exécute
- Tous les nœuds passent au vert si succès

**Dans Replit SHIVA :**
- Logs détaillés de l'exploration
- Confirmation de création de table `import_*`

Cette commande déclenchera le workflow complet et nous permettra de valider l'intégration Google Sheets → n8n → SHIVA → PostgreSQL.