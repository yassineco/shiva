# SHIVA - Single Hub for Insight, Value & Action

## Overview

SHIVA is a comprehensive BPO (Business Process Outsourcing) operations dashboard that centralizes KPI monitoring, provides real-time alerts, and delivers actionable insights for multi-site customer service management. The system tracks performance across four operational sites (Palmier, Marina, Maarif, Atlas) with a complete hierarchical role system.

**Architecture hiérarchique 5 niveaux fonctionnelle :**
- **CEO** : Vue exécutive globale avec KPIs consolidés
- **Directeur** : Pilotage site & activités avec KPIs détaillés par site
- **Resp. Activité** : Gestion opérationnelle par activité
- **ROP** : Supervision temps réel plateau
- **Superviseur** : Coaching équipe & qualité

**KPIs organisés en 4 domaines :**
- **Finance**: Budget, CA, Marge, Ratio CA/Budget (conversion EUR complète)
- **Production**: AHT, Occupancy, QA Score  
- **RH**: Heures travaillées, Productivité, Disponibilité, Absentéisme
- **Qualité**: Satisfaction client, Conformité processus

The application supports full role-based access with adaptive navigation, authentic BPO data integration, and 30 days of historical KPI data with PostgreSQL persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Tech Stack Choice
The application uses a modern full-stack TypeScript architecture:
- **Frontend**: React 18 + TypeScript + Vite for fast development and modern React features
- **Backend**: Express.js with TypeScript following FastAPI-style patterns for familiar Python-like structure
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **UI**: shadcn/ui components with Tailwind CSS for consistent, modern design
- **Charts**: Recharts for interactive data visualizations
- **Real-time**: WebSocket (Socket.IO) for live updates and alerts

### Architecture Pattern
The system follows a monorepo structure with clear separation of concerns:
- `client/` - React frontend application
- `server/` - Express.js backend API
- `shared/` - Common TypeScript types and database schema
- Unified build system with Vite handling both frontend bundling and development server

## Key Components

### Frontend Architecture
- **Component Structure**: Organized into layout, dashboard, and UI components
- **State Management**: TanStack Query for server state management with real-time updates
- **Routing**: Wouter for lightweight client-side routing + AutoRouter for role-based redirection
- **Authentication**: JWT-based auth with httpOnly cookies for security
- **Role Management**: Simulateur de rôle avec localStorage + sidebar adaptatif par rôle

### Backend Architecture
- **API Design**: Dual-layer REST APIs - legacy `/api/*` + new PostgreSQL `/api/db/*` endpoints
- **Data Storage**: PostgreSQL with Drizzle ORM, authentic BPO data structure
- **Real-time Communication**: WebSocket server for live alerts and KPI updates
- **Authentication Middleware**: JWT verification for protected routes
- **Database Layer**: Type-safe PostgreSQL operations with Drizzle ORM relations

### Database Schema (PostgreSQL + Drizzle ORM)
- **Sites**: 4 operational BPO locations with authentic BU codes (MAPALORGCC4, MAMARENGSA1, etc.)
- **Activities**: 10 BPO activities with complete jobcode mapping, sectors, billing types
- **KPI Records**: 12,960+ time-series records across 4 domains (Finance, RH, Production, Qualité)
- **Thresholds**: 5 critical alert rules with min/max boundaries
- **Relations**: Full Drizzle ORM relations with type-safe operations
- **Authentication**: JWT-based admin system (legacy compatibility maintained)

## Data Flow

### KPI Data Pipeline
1. **Data Generation**: Simulated KPI data for demonstration purposes
2. **Storage**: Time-series data stored with site/program relationships
3. **Aggregation**: Real-time calculation of metrics and trends
4. **Visualization**: Interactive charts and KPI cards on dashboard

### Alert System
1. **Rule Configuration**: Administrators set threshold-based alert rules
2. **Background Processing**: Periodic checks compare current KPIs against rules
3. **Real-time Notifications**: WebSocket pushes new alerts to connected clients
4. **Acknowledgment Workflow**: Users can acknowledge and resolve alerts

### Authentication Flow
1. **Login**: Username/password authentication with JWT token generation
2. **Session Management**: httpOnly cookies for secure token storage
3. **Route Protection**: Middleware validates tokens on protected endpoints
4. **WebSocket Auth**: Token-based authentication for real-time connections

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection (configured for future use)
- **drizzle-orm**: Type-safe ORM for database operations
- **socket.io**: Real-time WebSocket communication
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing (prepared for production use)

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives for shadcn/ui components
- **recharts**: Chart library for data visualization
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library

### Development Tools
- **TypeScript**: Type safety across the entire stack
- **Vite**: Fast development server and build tool
- **ESBuild**: Production bundling for server code

## Deployment Strategy

### Development Setup
- Single command development with `npm run dev`
- Vite handles frontend development server with HMR
- Express server runs with TypeScript compilation
- PostgreSQL database with Drizzle ORM for production-ready data persistence
- Automated data seeding with `tsx server/db/seedActivities.ts` and CSV parsing
- Migration tools: `tsx server/migrate-to-postgresql.ts` for full database transition

### Production Considerations
- **Database**: Ready for PostgreSQL integration with Drizzle migrations
- **Build Process**: Vite builds frontend, ESBuild bundles server
- **Environment Configuration**: Database URL and JWT secret via environment variables
- **Asset Serving**: Express serves built frontend assets in production

### Scalability Preparations
- **Database Schema**: Designed for efficient queries with proper indexing
- **Real-time Architecture**: WebSocket implementation ready for scaling with Redis adapter
- **API Structure**: RESTful design supports load balancing and caching
- **Type Safety**: Full TypeScript coverage prevents runtime errors in production

## Recent Changes (July 31, 2025)

### 🔗 INTÉGRATION n8n + GOOGLE SHEETS COMPLÈTE ET OPÉRATIONNELLE
- **API n8n fonctionnelle** : Endpoint `/api/n8n-working/webhook/working` testé et validé
- **Validation robuste** : Schémas Zod complets pour validation des données depuis Google Sheets
- **Mapping automatique des sites** : Correspondance nom ↔ UUID pour les 4 sites BPO
  - Palmier : 6e5b852e-696d-4f93-b381-ccced734964f
  - Marina : fbc596f5-f11b-4445-b3ef-ac69bfe1a972
  - Atlas : abd2ce03-126b-4e39-914c-d9d18d07ace3
  - Maarif : be8d48b0-a7f0-4828-86a1-8b356e1702d8
- **14 KPIs traités** : Finance (4), RH (5), Production (3), Qualité (2) avec support optionnel
- **Tests réussis** : 3/3 enregistrements traités sans erreur avec données réelles
- **Documentation complète** : N8N_INTEGRATION_GUIDE.md et N8N_INTEGRATION_RAPPORT_FINAL.md
- **Gestion des erreurs avancée** : Logging détaillé, validation, et retour de statut complet

### 📊 ARCHITECTURE DE L'INTÉGRATION n8n
- **Structure multi-API** : 3 endpoints (principal, legacy, statut) pour flexibilité maximale
- **Format standardisé** : Payload JSON avec workflow_id, execution_id, timestamp, data[]
- **Compatibilité Google Sheets** : Transformation automatique des colonnes vers format SHIVA
- **Traçabilité complète** : Source, ligne sheet, timestamp de traitement pour audit
- **Performance optimisée** : Traitement < 10ms pour 3 sites avec 14 KPIs chacun

### 🔍 NOUVELLE FONCTIONNALITÉ : EXPLORATION GOOGLE SHEETS DYNAMIQUE
- **Endpoint automatique** : `POST /api/explore-google-sheet` opérationnel
- **Analyse intelligente** : Détection automatique des onglets et colonnes
- **Types inférés** : TEXT, INTEGER, FLOAT, DATE, TIMESTAMP selon le contenu
- **PostgreSQL adaptatif** : Création/modification automatique des tables `import_*`
- **Sécurité renforcée** : Protection injection SQL avec `sanitizeSQLName()`
- **OAuth2 Google** : Authentification via token d'accès dans le payload
- **Documentation complète** : GOOGLE_SHEETS_EXPLORATION_GUIDE.md

## Recent Changes (July 24, 2025) - Précédent

### 🎯 CORRECTION CRITIQUE : SIMULATEUR DE RÔLE FONCTIONNEL
- **Problème résolu** : Le simulateur de rôle ne changeait pas les vues - tous les rôles affichaient la vue CEO
- **AutoRouter intégré** : Composant de routage automatique ajouté dans App.tsx pour redirection selon le rôle
- **Sidebar adaptatif** : Menu de navigation modifié pour s'adapter au rôle sélectionné
  - CEO : Site Details, Alerts, Analytics + Vue Exécutive + Finance/Production/RH
  - Directeur : Site Details, Alerts + Vue Directeur + Finance/Production
  - ROP/Superviseur : Alerts uniquement + leur dashboard spécifique
- **Routes corrigées** : Alignement des routes avec le mapping AutoRouter (/rop/control, /supervisor/pilotage)
- **useSetUserRole amélioré** : Déclenchement d'événement storage + rechargement pour activation
- **Interface clarifiée** : Titre "NAVIGATION (rôle actuel)" pour montrer le contexte

### 💰 CONVERSION MONÉTAIRE COMPLÈTE MAD → EUR
- **Toute la plateforme** : Conversion de tous les montants financiers de MAD vers EUR
- **Taux appliqué** : 1 MAD = 0.091 EUR (taux réaliste 2025)
- **Cohérence totale** : Budget 1.4M€, CA 1.5M€, CM 31.2%, CA/heure 26.1€
- **Formats unifiés** : Affichage en K€ pour les grands montants, € pour les détails

### 📊 INTÉGRATION KPIS ÉTENDUS CEO → DIRECTEUR
- **Mêmes KPIs que CEO** : 12 indicateurs identiques (7 Finance + 5 RH) pour la vue directeur
- **Filtrage intelligent par site** : Multiplicateurs spécifiques par site
  - Palmier : +15% (site performant)
  - Marina : +8% (site moyen+)
  - Atlas : -8% (site en amélioration)
  - Maarif : -15% (site en développement)
- **ExtendedKpiSection réutilisé** : Composant CEO adapté avec logique de filtrage
- **Interface adaptative** : Titre change selon le site sélectionné ("Tous les sites" ou "Site Palmier")

### 🗄️ MIGRATION POSTGRESQL + DRIZZLE ORM COMPLÈTE
- **Structure PostgreSQL complète** : 4 tables (sites, activities, kpi_records, thresholds) avec relations
- **Mapping activités authentiques** : 10 jobcodes BPO réels avec CSV parsing complet
- **Données massives** : 12,960 enregistrements KPI sur 30 jours + 1,349 alertes critiques
- **API PostgreSQL** : Nouveaux endpoints /api/db/* opérationnels avec Drizzle ORM
- **Scripts de maintenance** : seedActivities.ts, migrate-to-postgresql.ts, db-status.ts
- **Documentation enrichie** : README_DATABASE.md v2.0 avec architecture complète

### 📋 DOCUMENTATION PROJET COMPLÈTE GÉNÉRÉE  
- **RAPPORT_AVANCEMENT_SHIVA.md** : Rapport exécutif complet du projet
- **STATUS_TECHNIQUE.md** : Diagnostic technique détaillé avec métriques
- **CHANGELOG.md** : Historique complet des versions et corrections

✓ **Navigation Site → Directeur Corrigée avec Mapping Authentique**
- **Correction erreur lazy loading** : Résolution du problème de composant React avec import direct
- **Mapping site → activité authentique** : Utilisation des vraies données selon jobcodes fournis
  - Palmier (BU PALMIER) : Orange Convergent Service Client (MAPALORGCC4)
  - Marina (BU MARINA) : Engie TLV (MAMARENGSA1) 
  - Maarif/Medina (BU MEDINA) : Free Everest (MAMEDFRECC1)
  - Atlas (BU ATLAS) : Bouygues Telecom SC + SFR (CQTE/LEADS/PARC)
- **Navigation cliquable** : Cartes de site CEO dashboard redirigent vers vue directeur avec filtrage
- **Interface améliorée** : Titre dynamique avec nom du site, sections spécialisées par BU
- **Bug fixes** : Correction erreur `toLowerCase()` dans useSmartAiContext avec vérification role
- **Assistant IA simplifié** : Remplacement par version robuste sans erreurs undefined

✓ **Architecture Mobile Optimisée Maintenue**
- **Sidebar responsive** : Hamburger menu pour mobile, sidebar complète desktop
- **Système d'alertes mobile** : Bouton flottant + modal popup au lieu de panel fixe
- **Effets visuels** : Hover avec transformation et bordure bleue sur cartes sites
- **Mapping automatique** : Correspondance nom site ↔ ID (Palmier=1, Marina=2, etc.)

## Recent Changes (July 21, 2025) - Intégrations IA & Hiérarchie

✓ **Chatbot IA Contextuel Intégré et Optimisé**
- **SmartAiAssistant** : Interface drawer moderne avec bouton flottant
- **Analyse KPI en temps réel** : Récupération automatique des données selon le rôle
- **Réponses métier spécialisées** : Prompts adaptés CEO/Directeur avec insights BPO
- **Interface améliorée** : Correction bugs saisie multiple et affichage tronqué
- **Suggestions intelligentes** : Questions prédéfinies selon le niveau hiérarchique
- **API OpenAI intégrée** : Analyses contextuelles avec historique conversationnel

✓ **Intégration Ratio d'Encadrement vs Année Dernière**
- **Vue CEO** : Indicateur global consolidé avec évolution vs N-1 et benchmark industrie
- **Vue Directeur** : Ratios par activité avec comparaison historique et effectifs détaillés
- **Métriques par site/activité** : Affichage managers/agents avec tendances d'amélioration
- **Visualisation intégrée** : Badges colorés selon évolution (vert=amélioration, orange=dégradation)
- **API enrichie** : Structure complète avec current/lastYear/change/trend/headcount

✓ **Amélioration Interface KPI**
- **Libellés clarifiés** : "Complétude Budget" au lieu de "Performance" pour CEO
- **Indicateurs visuels** : Couleurs progressives (vert/bleu/orange) selon atteinte objectifs
- **Métriques détaillées** : Budget total, CA réalisé, pourcentage restant
- **Barres de progression** : Représentation visuelle précise du taux de complétude

✓ **Architecture Hiérarchique 5 Niveaux Implémentée**
- **Dashboards hiérarchiques**: CEO (/ceo/graphs) et Directeur (/director/overview) opérationnels
- **Système de filtres en cascade**: KpiContext avec filtrage site→activité→équipe→superviseur selon le rôle
- **Navigation contextuelle**: ContextZoomBar avec breadcrumbs cliquables pour navigation entre niveaux
- **Simulateur de rôle**: RoleSwitcher pour tester les différents niveaux hiérarchiques (localStorage)
- **API hiérarchique**: Routes /api/activities, /api/teams, /api/supervisors avec données mock réalistes
- **Types TypeScript**: KpiContext, RoleKpiData, HierarchyPath pour structure hiérarchique complète
- **KPIs par rôle**: useGetKpiByRole hook avec données spécialisées CEO (CA global, COPC) et Directeur (profit/FTE, occupancy)
- **Visualisations avancées**: Radar COPC, trends occupancy, répartition absences avec Recharts
- **Zoom descendant**: Navigation CEO→Sites→Activités avec pré-filtrage automatique

✓ **Intégration Complète SFR Télévente avec 3 Sous-activités**
- **Sous-activités SFR** : CQTE, LEADS, PARC avec KPIs spécialisés selon le tableau fourni
- **10 KPIs par sous-activité** : Absence, CAH VV HL, PM L VAL, SPH VV HL, Occupation, Activation, Churn Mobile 30j, I-SSAT, PLM, Taux Inq.
- **Component SfrKpiCard** : Interface dédiée avec couleurs par sous-activité (bleu/vert/violet)
- **Statuts intelligents** : good/warning/critical selon targets avec indicateurs visuels
- **Performance globale** : Score consolidé par sous-activité avec barre de progression
- **Dashboard directeur enrichi** : Section détaillée SFR avec métriques temps réel
- **API mise à jour** : Structure subActivities dans marginByActivity pour SFR Télévente

✓ **Intégration Données Réalistes Complète**
- **Mapping d'activité authentique** : 10 jobcodes réels (MAATLBTLCC1, MAMARENGSA1, etc.) avec structure BU/secteur/opération
- **KPIs réalistes** : Données basées sur ATLAS, MARINA, MEDINA, PALMIER avec métriques d'affaires authentiques
- **API enrichie** : Routes /api/kpis/realistic-ceo et /api/mapping/activity-overview avec données consolidées
- **Page démo /realistic-demo** : Interface complète avec graphiques améliorés, cartes détaillées par BU/opération
- **Visualisations optimisées** : Graphiques en barres, camemberts, tableaux de bord avec métriques par secteur
- **Structure hiérarchique** : CEO→BU→Secteur→Opération→Jobcode avec drill-down authentique

## Recent Changes (July 21, 2025) - Précédent

✓ **Complete Director Dashboard Implementation**
- **DirectorDashboard** (/director): Comprehensive executive overview with 5 operational domains
  - **Finance Section**: Revenue vs Forecast (AreaChart), Completion Rate (Gauge), Margin by Site (BarChart)
  - **HR Section**: Turnover 12-month trend (Stacked BarChart), Absenteeism tracking (LineChart)
  - **Quality Section**: CSAT & REIT dual gauges, 3-month benchmark trends, Bonus/Malus heatmap
  - **Télévente Section**: CA by Activity, Lead ROI analysis, Transformation rate with bullet chart
  - **COPC Section**: 8-dimension radar chart (Leadership, Planning, Management, People, Process, Technology, Environment, Continuous Improvement), Compliance badge with color coding
- Gradient backgrounds, smooth animations with Framer Motion, responsive grid layouts
- Advanced filter controls: site selector (all/Palmier/Marina/Maarif), period selector (week/month/quarter/year)
- Real-time data visualization with simulated director-level KPIs across all operational domains

✓ **AI Assistant Integration (AiAssistant.tsx)**
- Conversational chatbot with drawer interface and context-aware responses
- Intelligent query analysis supporting natural language questions about KPIs
- Specialized responses for margin analysis, turnover trends, conversion rates, satisfaction metrics
- Interactive suggestions and quick action buttons for common queries
- Real-time typing indicators and message threading with timestamps
- Context integration with current site/period filters and director dashboard data
- Support for queries like "Quels sites ont une marge < 25%?", "Montre la tendance du turnover", "Écart SLA par activité"

✓ **Enhanced Navigation & Architecture**
- Added "Vue Directeur" as primary navigation item with crown icon
- Updated routing with /director path for executive dashboard access
- Framer Motion animations for smooth page transitions and interactive elements
- Integration with existing TanStack Query infrastructure for data fetching

✓ **Comprehensive Testing Suite**
- **DirectorDashboard.test.tsx**: Complete component testing with mocked Recharts and Framer Motion
  - Tests for all KPI sections (Finance, HR, Quality, Télévente, COPC)
  - Filter interaction testing and data visualization validation
  - AI assistant integration testing (open/close, context passing)
  - Loading states, error handling, and responsive behavior testing
- **AiAssistant.test.tsx**: Chatbot functionality and intelligence testing
  - Message sending, suggestion clicking, query analysis validation
  - Context-aware response testing for margin, turnover, conversion queries
  - Typing indicators, Enter key handling, and UI interaction testing
  - Edge case handling for unknown queries and data validation

✓ **Data Architecture & Hooks**
- **useGetKpiDirector**: TypeScript hook with comprehensive interfaces for director-level KPIs
  - DirectorKpiData interface covering all 5 operational domains
  - Utility functions: calculateTrend, getPerformanceStatus, formatKpiValue
  - Simulated realistic data with 30-day historical trends and multi-site comparisons
  - Ready for future API integration with proper caching and error handling

✓ **Previous Achievements Maintained**
- All specialized dashboard pages (Finance, Production, HR) with interactive charts
- Advanced reporting endpoints with PostgreSQL integration and category support
- Real-time KPI data persistence with 4,860 records across sites/programs/categories
- Complete authentication system and WebSocket infrastructure

The application now provides a complete director-level operational cockpit with AI-powered insights, comprehensive data visualization across 5 operational domains, and enterprise-grade analytics capabilities for BPO management.