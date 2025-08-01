# Configuration Correcte n8n - Workflow SHIVA

## Architecture du Workflow

Votre workflow n8n doit avoir cette structure :

1. **Webhook** (reçoit les données) ✅ - Ne pas modifier
2. **HTTP Request** (appelle SHIVA) ❌ - À configurer

## Configuration du Nœud HTTP Request

### Si vous n'avez pas encore de nœud HTTP Request :
1. Cliquez sur le "+" après le webhook
2. Sélectionnez "HTTP Request" 
3. Connectez-le au webhook

### Configuration du Nœud HTTP Request :
- **Method** : POST
- **URL** : `http://localhost:5000/api/explore-google-sheet`
- **Authentication** : None
- **Send Headers** : Activé
  - Name: `Content-Type`
  - Value: `application/json`

### Body Parameters :
Sélectionnez "JSON" et utilisez :
```json
{
  "spreadsheetId": "{{ $json.spreadsheetId }}",
  "accessToken": "VOTRE_ACCESS_TOKEN_GOOGLE"
}
```

## Structure Complète du Workflow

```
[Webhook] → [HTTP Request vers SHIVA] → [Autres nœuds optionnels]
```

## Test
1. Envoyez des données au webhook
2. Le nœud HTTP Request appellera automatiquement SHIVA
3. SHIVA créera la table PostgreSQL

Le webhook reste inchangé - c'est le nœud HTTP Request qui doit pointer vers SHIVA.