# Guide d'Intégration n8n avec SHIVA ✅ OPÉRATIONNEL

## Vue d'ensemble

Cette documentation explique comment connecter votre workflow n8n avec Google Sheets à l'application SHIVA pour synchroniser automatiquement les données KPI dans la base PostgreSQL.

**🎯 STATUT : INTÉGRATION COMPLÈTE ET FONCTIONNELLE**
- ✅ API n8n opérationnelle
- ✅ Validation des données complète
- ✅ Mapping des sites automatique
- ✅ Traitement des 14 KPIs métier
- ✅ Tests réussis avec données réelles

## Configuration n8n

### 1. Endpoints Disponibles

**Endpoint principal (recommandé) :**
- URL : `https://votre-domaine-shiva.com/api/n8n-working/webhook/working`
- Méthode : POST
- Content-Type : application/json
- Status : ✅ Opérationnel et testé

**Endpoint de statut :**
- URL : `https://votre-domaine-shiva.com/api/n8n-working/status-working`
- Méthode : GET
- Retourne : Mapping des sites, KPIs supportés, statut de l'intégration

### 2. Structure des données attendues

```json
{
  "workflow_id": "workflow_google_sheets_sync",
  "execution_id": "exec_20250131_143052",
  "timestamp": "2025-01-31T14:30:52Z",
  "data": [
    {
      "site_name": "Palmier",
      "activity_name": "Orange Convergent Service Client",
      "date": "2025-01-31",
      "period": "daily",
      
      // KPIs Finance
      "budget": 125000,
      "chiffre_affaires": 138200,
      "marge_contributive": 31.2,
      "ca_par_heure": 26.1,
      
      // KPIs RH
      "heures_travaillees": 5760,
      "taux_absence": 2.5,
      "taux_productivite": 92.0,
      "effectif_agents": 196,
      "effectif_encadrement": 28,
      
      // KPIs Production
      "aht": 180,
      "occupancy": 85.5,
      "qa_score": 92.3,
      
      // KPIs Qualité
      "satisfaction_client": 4.2,
      "conformite_processus": 94.8,
      
      // Métadonnées optionnelles
      "source": "n8n-googlesheets",
      "workflow_id": "workflow_sync_001",
      "sheet_row": 15
    }
  ]
}
```

### 3. Configuration du workflow n8n

#### Nœud 1: Google Sheets (Trigger)
- **Operation:** Read
- **Document ID:** Votre ID Google Sheets
- **Sheet:** Feuille contenant les données KPI
- **Range:** A:Z (ou votre plage spécifique)
- **Trigger:** Schedule (ex: toutes les heures)

#### Nœud 2: Code/Function Node
```javascript
// Transformation des données Google Sheets vers format SHIVA
const items = $input.all();
const transformedData = [];

for (const item of items) {
  const row = item.json;
  
  // Adaptation selon votre structure Google Sheets
  const kpiRecord = {
    site_name: row.Site || row.A,
    activity_name: row.Activite || row.B,
    date: row.Date || new Date().toISOString().split('T')[0],
    period: "daily",
    
    // Finance - adaptez les colonnes selon votre sheet
    budget: parseFloat(row.Budget || row.C) || undefined,
    chiffre_affaires: parseFloat(row.CA || row.D) || undefined,
    marge_contributive: parseFloat(row.Marge || row.E) || undefined,
    ca_par_heure: parseFloat(row.CA_Heure || row.F) || undefined,
    
    // RH
    heures_travaillees: parseFloat(row.Heures || row.G) || undefined,
    taux_absence: parseFloat(row.Absence || row.H) || undefined,
    taux_productivite: parseFloat(row.Productivite || row.I) || undefined,
    effectif_agents: parseInt(row.Agents || row.J) || undefined,
    effectif_encadrement: parseInt(row.Managers || row.K) || undefined,
    
    // Production
    aht: parseFloat(row.AHT || row.L) || undefined,
    occupancy: parseFloat(row.Occupancy || row.M) || undefined,
    qa_score: parseFloat(row.QA || row.N) || undefined,
    
    // Qualité
    satisfaction_client: parseFloat(row.CSAT || row.O) || undefined,
    conformite_processus: parseFloat(row.Conformite || row.P) || undefined,
    
    // Métadonnées
    source: "n8n-googlesheets",
    sheet_row: row.$position + 2 // +2 car header + index 0
  };
  
  transformedData.push(kpiRecord);
}

// Format final pour SHIVA
const payload = {
  workflow_id: $workflow.id,
  execution_id: $execution.id,
  timestamp: new Date().toISOString(),
  data: transformedData
};

return [{ json: payload }];
```

#### Nœud 3: HTTP Request (vers SHIVA)
- **Method:** POST
- **URL:** `https://votre-domaine-shiva.com/api/n8n/webhook/kpi-data`
- **Headers:**
  - Content-Type: application/json
  - Authorization: Bearer YOUR_API_TOKEN (si authentification requise)
- **Body:** {{ $json }}

### 4. Gestion des erreurs

#### Nœud Error Handler
```javascript
// En cas d'erreur, log et notifier
const errorData = {
  workflow_id: $workflow.id,
  execution_id: $execution.id,
  error: $input.first().error.message,
  timestamp: new Date().toISOString(),
  failed_records: $input.first().json?.data?.length || 0
};

console.error('SHIVA Sync Error:', errorData);
return [{ json: errorData }];
```

## APIs disponibles

### 1. Webhook principal
`POST /api/n8n/webhook/kpi-data`
- Reçoit et traite les données depuis n8n
- Valide et insère dans PostgreSQL
- Retourne statistiques de traitement

### 2. Statut de l'intégration
`GET /api/n8n/status`
- Statistiques des données reçues
- Dernière mise à jour
- Nombre de sites/activités

### 3. Données récentes
`GET /api/n8n/recent-data?limit=50`
- Derniers enregistrements reçus depuis n8n
- Utile pour debugging

## Mapping des données

### Sites supportés
- Palmier
- Marina  
- Maarif
- Atlas

### Activités (exemples)
- Orange Convergent Service Client
- Engie TLV
- Free Everest
- Bouygues Telecom SC

### KPIs par domaine

**Finance :**
- budget (EUR)
- chiffre_affaires (EUR)
- marge_contributive (%)
- ca_par_heure (EUR/h)

**RH :**
- heures_travaillees (hours)
- taux_absence (%)
- taux_productivite (%)
- effectif_agents (count)
- effectif_encadrement (count)

**Production :**
- aht (seconds)
- occupancy (%)
- qa_score (%)

**Qualité :**
- satisfaction_client (score)
- conformite_processus (%)

## Test de l'intégration

### 1. Test avec curl
```bash
curl -X POST https://votre-domaine-shiva.com/api/n8n/webhook/kpi-data \
-H "Content-Type: application/json" \
-d '{
  "workflow_id": "test_workflow",
  "execution_id": "test_exec_001",
  "timestamp": "2025-01-31T14:30:52Z",
  "data": [{
    "site_name": "Palmier",
    "activity_name": "Test Activity",
    "date": "2025-01-31",
    "period": "daily",
    "budget": 10000,
    "chiffre_affaires": 12000
  }]
}'
```

### 2. Vérification du statut
```bash
curl https://votre-domaine-shiva.com/api/n8n/status
```

## Troubleshooting

### Erreurs communes

1. **Validation Error :** Structure des données incorrecte
   - Vérifiez le format JSON
   - Assurez-vous que les champs obligatoires sont présents

2. **Site/Activity Not Found :** 
   - Les nouveaux sites/activités sont créés automatiquement
   - Vérifiez l'orthographe exacte

3. **Database Connection Error :**
   - Vérifiez la connexion PostgreSQL
   - Consultez les logs serveur SHIVA

### Logs et monitoring

Les logs sont disponibles dans :
- Console n8n pour les erreurs workflow
- Logs serveur SHIVA pour les erreurs API
- Dashboard SHIVA pour visualiser les données importées

## Sécurité

- Utilisez HTTPS pour tous les appels API
- Configurez l'authentification si nécessaire
- Limitez l'accès au webhook aux IPs n8n autorisées
- Surveillez les logs pour détecter les tentatives d'accès non autorisées