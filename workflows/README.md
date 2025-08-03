# Workflows N8N pour InsightSphere

Ce répertoire contient les workflows N8N pour l'extraction et l'intégration des données KPI dans InsightSphere.

## Workflows disponibles

### `workflow_casablanca_real_data.json`
**Extraction Données Réelles Casablanca → InsightSphere**

Workflow automatisé qui :
- 🔄 Se déclenche toutes les 6 heures
- 📊 Extrait les données depuis Google Sheets (Casablanca)
- 🔍 Détecte automatiquement les feuilles de données
- 🎯 Filtre les sites marocains (préfixe MA)
- 📈 Calcule les KPI financiers et opérationnels
- 🚀 Importe les données dans InsightSphere via API

#### Configuration requise
1. **Credentials Google API** configurés dans N8N
2. **API InsightSphere** accessible sur `http://localhost:5000`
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
