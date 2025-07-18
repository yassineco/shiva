# SHIVA - Single Hub for Insight, Value & Action

## Overview

SHIVA is a comprehensive BPO (Business Process Outsourcing) operations dashboard that centralizes KPI monitoring, provides real-time alerts, and delivers actionable insights for multi-site customer service management. The system tracks performance across three operational sites (Palmier, Marina, and Maarif) and six operational programs, monitoring key metrics organized into three KPI families:

- **Finance**: Revenue, Cost per Contact, Margin
- **Production**: AHT (Average Handle Time), Occupancy, QA Score  
- **RH (Human Resources)**: Turnover Rate, Absenteeism, Headcount

The application now supports categorized KPI analysis with 30 days of historical data for each site/program/category combination.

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
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: JWT-based auth with httpOnly cookies for security

### Backend Architecture
- **API Design**: RESTful endpoints under `/api/` with clear resource-based URLs
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Real-time Communication**: WebSocket server for live alerts and KPI updates
- **Authentication Middleware**: JWT verification for protected routes

### Database Schema
- **Users**: Admin authentication system
- **Sites**: Three operational locations (Palmier, Marina, Maarif)
- **Programs**: Six operational programs for different service types
- **KPI Data**: Time-series data with categorization (Finance, Production, RH) including:
  - Category-specific fields (category, kpiName, value, unit)
  - Legacy fields for backward compatibility (aht, occupancy, qaScore, etc.)
- **Alert System**: Configurable rules and triggered alerts with acknowledgment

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
- Automated data seeding with `tsx scripts/seed-data.ts` generating 30 days of realistic KPI data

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

## Recent Changes (July 18, 2025)

✓ **KPI Categorization Implementation**
- Added three KPI families: Finance, Production, RH
- Updated database schema with category enum and flexible value fields
- Generated 4,860 KPI data records across 3 sites × 6 programs × 3 categories × 30 days
- Maintained backward compatibility with legacy KPI fields

✓ **Database Migration to PostgreSQL**
- Migrated from in-memory storage to PostgreSQL with Drizzle ORM
- Implemented comprehensive storage interface with category support
- Added new API endpoints for category-specific KPI retrieval

✓ **Advanced Reporting Endpoints**
- **GET /api/kpi/aggregate**: KPI aggregation with statistical functions (avg, sum, min, max)
  - Required parameter: category (Finance, Production, RH)
  - Optional filters: stat, date_from, date_to, site, program
  - Returns aggregated values grouped by KPI name with units
- **GET /api/kpi/timeseries**: Time series analysis with configurable intervals
  - Required parameter: category (Finance, Production, RH) 
  - Optional filters: site, program, interval (day, week, month)
  - Returns chronological data points for trend analysis over 30-day periods
- Full SQL-based implementation with parameterized queries for optimal performance
- Comprehensive parameter validation and error handling
- Test suite covering all functionality and edge cases

✓ **Interactive Chart Components with Recharts**
- **ChartCard**: Reusable container with title, statistics, and trend indicators
  - Supports numerical trends (+/-) and directional indicators (up/down/stable)
  - Automatic trend icon selection and color coding (green/red/gray)
  - Responsive design with dark mode support
- **LineTrend**: Line chart component for time series visualization
  - Automatic data transformation for Recharts compatibility
  - Customizable colors, height, and tooltip formatting
  - Multi-series support with legend and date formatting
- **BarStack**: Stacked bar chart for comparative analysis
  - Same data transformation pipeline as LineTrend
  - Configurable stack grouping and color schemes
  - Responsive layout with interactive tooltips
- **useKpiTimeseries**: TanStack Query hook for real-time data fetching
  - Automatic parameter validation and error handling
  - Built-in caching and refetch capabilities
  - Utility functions for data grouping and latest value extraction
- **Analytics Page**: Complete dashboard showcasing all chart components
  - Interactive filters for category, interval, and site selection
  - Real-time trend calculations and performance indicators
  - Responsive grid layout with loading states

✓ **Data Generation & Seeding**
- Created automated seeding script with realistic KPI ranges
- Finance KPIs: Revenue ($50K-$200K), Cost per Contact ($5.50-$12.00), Margin (15-35%)
- Production KPIs: AHT (180-400s), Occupancy (70-95%), QA Score (75-98%)
- RH KPIs: Turnover Rate (8-25%), Absenteeism (2-15%), Headcount (45-120)

✓ **Specialized Dashboard Pages**
- **Dashboard Finance** (/dashboard/finance): Revenue tracking, cost analysis, margin monitoring
  - Real-time KPI cards with trend indicators and percentage changes
  - Interactive filters: site selection, interval (day/week/month), date range picker
  - Specialized charts: revenue evolution, cost per contact trends, margin analysis
  - Combined financial overview with multi-series visualization
- **Dashboard Production** (/dashboard/production): AHT monitoring, occupancy tracking, quality scores
  - Performance metrics with time formatting for AHT and percentage displays
  - Production-specific trend calculations (lower AHT = better performance)
  - Interactive charts for operational efficiency analysis
- **Dashboard RH** (/dashboard/hr): Turnover rates, absenteeism tracking, headcount management
  - HR-specific KPI formatting and trend interpretations
  - Comprehensive workforce analytics with retention metrics
  - Enhanced sidebar navigation with specialized dashboard sections
- All pages feature responsive design, loading states, error handling, and breadcrumb navigation
- Integrated with useKpiTimeseries hook for real-time data fetching and TanStack Query caching

The application now provides enterprise-grade reporting capabilities with authentic data persistence, advanced analytics, specialized dashboards for each operational domain, and scalable architecture for comprehensive operational insights.