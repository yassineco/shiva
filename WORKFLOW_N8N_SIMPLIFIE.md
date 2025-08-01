# Workflow n8n Simplifié - Injection Données Réelles

## Configuration Finale

### Nœud "HTTP Request" (au lieu d'explorer Google Sheets)
- **URL** : `http://localhost:5000/api/ingest-real-data`
- **Method** : `POST`
- **Headers** : `Content-Type: application/json`

### Body Parameters
```json
{
  "activityType": "telemarketing",
  "siteCode": "ATLAS", 
  "dataDate": "2025-01-31",
  "rawData": [
    {
      "agent": "Agent001",
      "calls_handled": 45,
      "aht_seconds": 180,
      "conversion_rate": 8.5,
      "revenue": 1250.00
    },
    {
      "agent": "Agent002", 
      "calls_handled": 52,
      "aht_seconds": 165,
      "conversion_rate": 12.3,
      "revenue": 1890.00
    }
  ]
}
```

## Test Direct depuis n8n

**Activez le webhook** puis lancez depuis votre terminal :

```bash
curl -X POST http://localhost:5678/webhook-test/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{
  "activityType": "telemarketing",
  "siteCode": "ATLAS",
  "dataDate": "2025-01-31",
  "rawData": [
    {"agent": "Agent001", "calls": 45, "revenue": 1250},
    {"agent": "Agent002", "calls": 52, "revenue": 1890}
  ]
}'
```

## Évolutivité

Cette structure vous permet d'ajouter facilement :
- **Nouveaux types d'activités** : service_client, support_tech, etc.
- **Nouvelles sources** : CSV, autres APIs
- **Mapping personnalisé** : colonnes sources → KPIs SHIVA
- **Traitement par lots** : validation, transformation automatique

## Avantages

✅ **Simple** : Un seul endpoint pour toutes les données  
✅ **Flexible** : S'adapte à tous types d'activités  
✅ **Traçable** : Historique complet des ingestions  
✅ **Évolutif** : Facile d'ajouter de nouvelles sources