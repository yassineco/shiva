# SHIVA Database - Structure PostgreSQL + Drizzle ORM

## 🏗️ Architecture Complète

### Tables Créées
```sql
✅ sites           - 4 records  (Sites BPO authentiques)
✅ activities      - 6 records  (Activités par site)  
✅ kpi_records     - 2160+ records (30 jours de données)
✅ thresholds      - 5 records  (Seuils critiques)
```

### Structure des Données

#### Sites BPO Authentiques
| Site | BU Code | Activité Principale |
|------|---------|-------------------|
| Palmier | MAPALORGCC4 | Orange Convergent Service Client |
| Marina | MAMARENGSA1 | Engie TLV |
| Maarif | MAMEDFRECC1 | Free Everest |
| Atlas | MAATLSFRCC1 | SFR Télévente (3 sous-activités) |

#### Domaines KPI
- **Finance** : Revenue, Margin, Cost per Contact
- **RH** : Turnover Rate, Absenteeism, Headcount  
- **Production** : AHT, Occupancy, FCR
- **Qualité** : QA Score, CSAT, NPS

#### Données Générées
- **Période** : 30 jours glissants (jusqu'à aujourd'hui)
- **Fréquence** : Quotidienne pour chaque KPI
- **Sites x Activités x KPIs x Jours** = 2,160+ enregistrements
- **Seuils critiques** : 5% des données marquées comme critiques

---

## 🔧 Fichiers Drizzle ORM

### `server/db/schema.ts`
- Définitions tables PostgreSQL avec relations
- Types TypeScript générés automatiquement
- Contraintes d'intégrité référentielle

### `server/db/index.ts`  
- Connexion Neon PostgreSQL avec pool
- Instance Drizzle configurée avec schéma
- Fonction de test de connexion

### `server/db/seed.ts`
- Script de peuplement avec données authentiques
- Support ES modules (import.meta.url)
- Génération aléatoire mais réaliste des KPIs

---

## 🚀 Utilisation

### Scripts Disponibles
```bash
# Appliquer le schéma (si drizzle.config.ts configuré)
npm run db:push

# Seeding manuel des données
tsx server/db/seed.ts

# Vérification du statut
tsx scripts/db-status.ts
```

### Requêtes Utiles
```sql
-- Données récentes par site
SELECT s.name, kr.domain, kr.name, kr.value, kr.unit, kr.date
FROM kpi_records kr
JOIN sites s ON kr.site_id = s.id
WHERE kr.date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY kr.date DESC, s.name;

-- KPIs critiques
SELECT s.name, a.name, kr.domain, kr.name, kr.value 
FROM kpi_records kr
JOIN sites s ON kr.site_id = s.id
JOIN activities a ON kr.activity_id = a.id
WHERE kr.is_critical = true;

-- Performance par site
SELECT s.name, 
       AVG(CASE WHEN kr.name = 'Margin' THEN kr.value END) as avg_margin,
       AVG(CASE WHEN kr.name = 'Occupancy' THEN kr.value END) as avg_occupancy
FROM kpi_records kr
JOIN sites s ON kr.site_id = s.id
WHERE kr.date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY s.name;
```

---

## ⚙️ Configuration Environment

```bash
# Variables requises
DATABASE_URL=postgresql://user:pass@host:port/db
PGHOST=host
PGPORT=5432
PGUSER=user
PGPASSWORD=password
PGDATABASE=dbname
```

---

## 📊 Métriques Actuelles

- **Total KPI Records** : 2,160+
- **Période couverte** : 30 jours 
- **Sites opérationnels** : 4
- **Activités trackées** : 6 (dont 3 SFR sous-activités)
- **Domaines métier** : 4 (Finance, RH, Production, Qualité)
- **KPIs uniques** : 12 par domaine
- **Données critiques** : ~5% marquées automatiquement

---

## 🎯 Activités BPO avec Mapping Complet

### Structure CSV générée
```csv
jobcode,label,bu_name,site,sector,activity_type,billing_type,is_active
MAPALORGCC4,ORANGE Convergent Service Client,BU PALMIER,PALMIER,Service Client,Entrant,à l'Heure,true
MAMARENGSA1,ENGIE TLV - Techniques et Logistique de Vente,BU MARINA,MARINA,Télévente,Sortant,à l'Acte,true
MAMEDFRECC1,FREE Everest - Service Client et Convergent,BU MEDINA,MAARIF,Service Client,Entrant,à l'Heure,true
MAATLSFRCC1,SFR Télévente - CQTE Clients Qualifiés,BU ATLAS,ATLAS,Télévente,Sortant,à l'Acte,true
...
```

### API Endpoints PostgreSQL
- **GET /api/db/sites** - Liste des sites BPO
- **GET /api/db/activities** - Toutes les activités avec jobcodes  
- **GET /api/db/activities/active** - Activités actives uniquement
- **GET /api/db/activities/site/:site** - Activités par site
- **GET /api/db/kpi-records** - Données KPI avec filtres
- **GET /api/db/dashboard/summary** - Résumé dashboard PostgreSQL

### Scripts de Maintenance
```bash
# Seeding des activités avec CSV
tsx server/db/seedActivities.ts

# Vérification statut base
tsx scripts/db-status.ts

# Migration complète vers PostgreSQL  
tsx server/migrate-to-postgresql.ts
```

---

*Base de données SHIVA v2.0 - Production Ready*
*PostgreSQL + Drizzle ORM + Mapping Activités Authentiques*