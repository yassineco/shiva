# Guide de Test des Workflows Casablanca N8N

## 🎯 Objectif
Tester et valider les workflows d'extraction automatique des données Casablanca depuis Google Sheets vers InsightSphere.

## 📋 Prérequis

### 1. N8N installé et fonctionnel
- Interface n8n accessible (généralement http://localhost:5678)
- Compte utilisateur configuré

### 2. Credentials Google API configurés dans N8N
- Service Account Google configuré
- Clé JSON téléchargée
- Accès au spreadsheet autorisé

### 3. API InsightSphere démarrée
```bash
cd /home/yassine/IA/InsightSphere
npm run dev
# API accessible sur http://localhost:3001
```

## 🚀 Étapes de Test

### Phase 1: Import du Workflow (Recommandé)

1. **Importez le workflow ultra-compatible**
   - Ouvrez n8n (http://localhost:5678)
   - Cliquez sur "Import workflow"
   - Sélectionnez: `/home/yassine/IA/InsightSphere/workflows/workflow_casablanca_ultra_compatible.json`

2. **Configurez les credentials Google**
   - Dans n8n, allez dans "Credentials"
   - Créez un nouveau credential "Google Service Account"
   - Uploadez votre fichier JSON de service account
   - Testez la connexion

### Phase 2: Configuration du Workflow

3. **Vérifiez les nœuds du workflow**
   - ✅ **Obtenir Infos Spreadsheet** : Récupère la liste des feuilles
   - ✅ **Sélection Automatique Feuilles** : Détecte automatiquement les bonnes feuilles
   - ✅ **Extraire Données Brutes** : Lit les données de revenue
   - ✅ **Extraire Sites Référentiel** : Lit le référentiel des sites
   - ✅ **Transformer Données** : Traite et enrichit les données
   - ✅ **Envoyer vers InsightSphere** : POST vers l'API

4. **Configurez les paramètres**
   - Vérifiez l'URL du spreadsheet: `1bmH0CPX2hsRtyzE41pktmbIHP0DAF-xCXLJ2sa37O5Q`
   - Vérifiez l'URL de l'API InsightSphere: `http://localhost:3001/api/n8n/revenue-data`

### Phase 3: Tests d'Exécution

5. **Test manuel (Debug)**
   - Cliquez sur "Execute Workflow" avec l'option "Debug"
   - Observez l'exécution nœud par nœud
   - Vérifiez les logs dans chaque nœud de Code

6. **Test de la sélection automatique des feuilles**
   - Le nœud "Sélection Automatique Feuilles" doit afficher:
     ```
     🎯 SÉLECTION FINALE:
     Données brutes: "Nom de la feuille détectée"
     Référence sites: "Nom de la feuille détectée"
     ```

7. **Test de l'extraction des données**
   - Le nœud "Extraire Données Brutes" doit retourner des lignes de données
   - Le nœud "Extraire Sites Référentiel" doit retourner la liste des sites

8. **Test de la transformation**
   - Le nœud "Transformer Données" doit produire un JSON structuré
   - Format attendu:
     ```json
     [
       {
         "site_code": "CAS001",
         "program_name": "Formation Excel",
         "date": "2024-01-15",
         "revenue": 25000,
         "participants": 45,
         "satisfaction": 4.2
       }
     ]
     ```

9. **Test de l'envoi vers l'API**
   - Le nœud final doit retourner un code 200/201
   - Vérifiez que les données sont bien reçues dans InsightSphere

### Phase 4: Tests d'Erreur et Robustesse

10. **Test avec feuilles manquantes**
    - Modifiez temporairement l'ID du spreadsheet pour tester la gestion d'erreur
    - Le workflow doit afficher des messages d'erreur clairs

11. **Test avec noms de feuilles modifiés**
    - Le système doit automatiquement détecter les bonnes feuilles même si les noms changent

12. **Test de planification**
    - Configurez un trigger "Schedule" (ex: toutes les heures)
    - Vérifiez que l'exécution automatique fonctionne

## 🐛 Troubleshooting

### Erreur "Could not find property option"
**Solution**: Utilisez `workflow_casablanca_ultra_compatible.json` (garanti compatible)

### Erreur 404 "Sheet not found"
**Vérification**:
1. L'ID du spreadsheet est correct
2. Le service account a accès au document
3. Les feuilles existent dans le document

### Erreur de credentials Google
**Solution**:
1. Vérifiez que le fichier JSON du service account est valide
2. Que l'email du service account a accès au spreadsheet
3. Que l'API Google Sheets est activée

### API InsightSphere inaccessible
**Solution**:
```bash
cd /home/yassine/IA/InsightSphere
npm install
npm run dev
```

### Données mal transformées
**Debug**:
1. Vérifiez les logs du nœud "Sélection Automatique Feuilles"
2. Inspectez les données brutes retournées par Google Sheets
3. Adaptez la logique de transformation si nécessaire

## 📊 Validation des Résultats

### Dans n8n
- ✅ Workflow s'exécute sans erreur
- ✅ Tous les nœuds affichent un statut vert
- ✅ Les logs montrent la détection correcte des feuilles
- ✅ Les données transformées ont le bon format

### Dans InsightSphere
- ✅ Les nouvelles données apparaissent dans la base
- ✅ Les KPIs sont correctement calculés
- ✅ Aucune donnée dupliquée

### Monitoring
- ✅ Configurez des alertes en cas d'échec
- ✅ Surveillez les logs d'exécution
- ✅ Vérifiez périodiquement la qualité des données

## 🔄 Versions Alternatives

Si `workflow_casablanca_ultra_compatible.json` pose problème:

1. **Plan B**: `workflow_casablanca_simple.json`
   - Version simplifiée sans complexité supplémentaire

2. **Plan C**: `workflow_casablanca_ai_fixed.json`
   - Version avec IA pour la sélection des feuilles
   - Nécessite une clé API OpenAI configurée

## 📞 Support

En cas de problème, vérifiez:
1. Les logs détaillés dans chaque nœud
2. La connectivité Google Sheets et API InsightSphere
3. Les formats de données attendus

**Logs utiles**:
- Console n8n pour les erreurs d'exécution
- Terminal InsightSphere pour les erreurs API
- Google Cloud Console pour les erreurs d'accès

---

✅ **Workflow testé et validé le**: [Date à remplir]
✅ **Environnement**: [Production/Test]
✅ **Fréquence d'exécution**: [Planification configurée]
