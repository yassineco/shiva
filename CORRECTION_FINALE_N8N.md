# Correction Finale - Nœud "Appeler SHIVA"

## Problème Identifié
Le Body Parameters contient du JSON en double, causant l'erreur de validation.

## Solution : Nettoyer Complètement le Body Parameters

### 1. Dans le nœud "Appeler SHIVA"
### 2. Section "Body Parameters" - EFFACEZ TOUT
### 3. Entrez UNIQUEMENT ce JSON propre :

```json
{
  "spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  "accessToken": "test_token"
}
```

### 4. Vérifiez la section Headers
Doit contenir SEULEMENT :
- Name: `Content-Type`
- Value: `application/json`

### 5. Supprimez tout contenu des Query Parameters

## Test Final
Une fois corrigé, relancez la commande curl :
```bash
curl -X POST http://localhost:5678/webhook-test/shiva-explore-trigger \
-H "Content-Type: application/json" \
-d '{"spreadsheetId": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms", "accessToken": "test_token"}'
```

Le problème vient du texte dupliqué dans Body Parameters - une fois nettoyé, SHIVA devrait répondre correctement.