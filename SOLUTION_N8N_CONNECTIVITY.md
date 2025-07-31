# Solution Connectivité n8n → SHIVA

## Problème Identifié
n8n ne peut pas accéder à `localhost:5000` car ils sont dans des environnements réseau différents.

## Solutions Possibles

### Solution 1: URL Replit Publique (Recommandée)
Utilisez l'URL publique de votre Repl :
```
https://[nom-de-votre-repl].[votre-username].repl.co/api/explore-google-sheet
```

### Solution 2: IP Host Machine  
Si n8n est en Docker, utilisez :
```
http://host.docker.internal:5000/api/explore-google-sheet
```

### Solution 3: IP Réseau Local
Trouvez l'IP de votre machine :
```bash
# Linux/Mac
hostname -I | awk '{print $1}'
# Puis utilisez: http://[IP]:5000/api/explore-google-sheet
```

### Solution 4: Tunnel ngrok (Test rapide)
```bash
# Installer ngrok et créer un tunnel
ngrok http 5000
# Utiliser l'URL temporaire fournie
```

## Configuration n8n Recommandée

### Pour Production Replit
```
URL: https://[votre-repl].repl.co/api/explore-google-sheet
Method: POST
Headers: Content-Type: application/json
```

### Pour Développement Local  
```
URL: http://host.docker.internal:5000/api/explore-google-sheet
Method: POST
Headers: Content-Type: application/json
```

## Test de Connectivité

Avant de configurer n8n, testez depuis votre machine n8n :
```bash
# Test basic de connectivité
ping [IP-SHIVA]
curl -I http://[IP-SHIVA]:5000/api/explore-google-sheet
```