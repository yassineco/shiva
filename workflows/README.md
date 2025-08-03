# Workflows N8N pour InsightSphere

Ce répertoire contient les workflows N8N pour l'extraction et l'intégration des données KPI dans InsightSphere.

## Workflows disponibles

### 1. workflow_casablanca_ultra_compatible.json ⭐ RECOMMANDÉ
**Version ultra-compatible garantie**
- ✅ Compatible avec toutes les versions de n8n
- ✅ Utilise uniquement les nœuds HTTP Request et Code
- ✅ Détection automatique intelligente des feuilles
- ✅ Gestion d'erreurs très robuste
- ✅ Logs détaillés et fallbacks multiples

### 2. workflow_casablanca_simple.json
**Version simple et robuste sans IA**
- ✅ Très bonne compatibilité avec n8n
- ✅ Détection automatique des feuilles par nom et index
- ✅ Gestion d'erreurs robuste
- ✅ Fallbacks multiples

### 3. workflow_casablanca_ai_fixed.json
**Version avec intelligence artificielle (GPT-4) - Corrigée**
- 🤖 Utilise GPT-4 pour analyser et sélectionner les bonnes feuilles
- ✅ Configuration OpenAI corrigée pour n8n
- ⚠️ Nécessite une clé API OpenAI
- ⚠️ Peut nécessiter une version récente de n8n

### 4. workflow_casablanca_ai.json
**Version IA (possibles problèmes d'import)**
- ⚠️ Peut avoir des problèmes d'import selon la version de n8n
- 🔧 Utilisez plutôt `workflow_casablanca_ai_fixed.json`

### 5. workflow_casablanca_real_data.json
**Version de base (legacy)**
- Version historique pour référence
- Moins robuste que les versions récentes

## Installation recommandée - Ordre de priorité

1. **ESSAYEZ D'ABORD** : `workflow_casablanca_ultra_compatible.json` ⭐
2. **ALTERNATIVE** : `workflow_casablanca_simple.json`
3. **AVEC IA** : `workflow_casablanca_ai_fixed.json` (si vous avez OpenAI)

## Troubleshooting

### Erreur "Could not find property option"
✅ **SOLUTION** : Utilisez `workflow_casablanca_ultra_compatible.json`

### Erreur 404 "Sheet not found"
- Vérifiez les noms des feuilles dans votre Google Sheets
- Les workflows ont des fallbacks automatiques
- Regardez les logs pour voir quelle feuille a été sélectionnée

### Erreur d'authentification Google
- Vérifiez vos credentials Google API
- Assurez-vous que les scopes sont corrects
- Testez l'accès au spreadsheet

### Workflow ne s'importe pas
- Utilisez `workflow_casablanca_ultra_compatible.json`
- Vérifiez que votre version de n8n est à jour
3. **Google Sheets ID** : `1bmH0CPX2hsRtyzE41pktmbIHP0DAF-xCXLJ2sa37O5Q`

#### Nœuds du workflow
1. **Déclencheur** - Schedule (toutes les 6h)
2. **Info Spreadsheet** - Récupère les métadonnées
3. **Détection Feuilles** - Identifie automatiquement les feuilles
4. **Extraction Données** - Récupère les données brutes
5. **Extraction Référentiel** - Récupère le référentiel sites
6. **Traitement** - Calcule les KPI et formate les données
7. **Envoi InsightSphere** - POST vers l'API
8. **Validation** - Vérifie les résultats

#### Utilisation
1. Importer le workflow dans N8N
2. Configurer les credentials Google API
3. Vérifier l'URL de l'API InsightSphere
4. Activer le workflow

#### Résolution de problèmes
- **Erreur 400** : Vérifier les credentials Google API
- **Timeout** : Réduire la plage de données (range)
- **Feuilles non trouvées** : Vérifier les noms dans le Google Sheets
