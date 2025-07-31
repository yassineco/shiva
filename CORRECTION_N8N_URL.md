# Correction URL n8n pour SHIVA

## Problème Identifié

L'erreur 404 "The resource you are requesting could not be found" indique que l'URL configurée dans votre nœud n8n est incorrecte.

## URL Incorrecte (Actuelle)
```
https://shiva.replit.app/api/explore-google-sheet
```

## URL Correcte à Utiliser

### Pour Développement Local
```
http://localhost:5000/api/explore-google-sheet
```

### Pour Production Replit
```
https://[votre-repl-name].[votre-username].repl.co/api/explore-google-sheet
```

## Correction dans n8n

1. **Ouvrir le nœud "Appeler SHIVA"**
2. **Modifier le champ URL** vers : `http://localhost:5000/api/explore-google-sheet`
3. **Vérifier la méthode** : POST
4. **Sauvegarder** le workflow

## Test de Connectivité

Avant de relancer le workflow, testez la connectivité :

```bash
# Test direct de l'endpoint SHIVA
curl -X POST http://localhost:5000/api/explore-google-sheet \
-H "Content-Type: application/json" \
-d '{
  "spreadsheetId": "test",
  "accessToken": "test"
}'
```

## Configuration Réseau n8n

Si n8n et SHIVA sont sur des containers différents, utilisez :

### Docker Compose
```yaml
# Si vous utilisez docker-compose
networks:
  - shiva-network
```

### IP Host Machine
```
http://host.docker.internal:5000/api/explore-google-sheet
```

## URLs Disponibles SHIVA

Voici tous les endpoints disponibles :

```
POST http://localhost:5000/api/explore-google-sheet     # Nouveau endpoint
POST http://localhost:5000/api/n8n-working/webhook/working  # n8n working
GET  http://localhost:5000/api/n8n-working/status-working   # Status
```

## Test Complet Recommandé

1. **Vérifier SHIVA** : `curl http://localhost:5000/api/health` (si disponible)
2. **Corriger l'URL n8n** : `http://localhost:5000/api/explore-google-sheet`
3. **Tester le workflow** avec un spreadsheet valide
4. **Vérifier les logs** SHIVA pour confirmation

La correction de l'URL devrait résoudre l'erreur 404 immédiatement.