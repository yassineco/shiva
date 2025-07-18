# SHIVA - Single Hub for Insight, Value & Action

## Overview

SHIVA is a comprehensive BPO (Business Process Outsourcing) operations dashboard that centralizes KPI monitoring, provides real-time alerts, and delivers actionable insights for multi-site customer service management. The system tracks performance across three operational sites (Palmier, Marina, and Maarif) and six operational programs, monitoring key metrics like AHT, Occupancy, QA Score, Cost per Contact, Margin, and CSAT.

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
- **KPI Data**: Time-series data for performance metrics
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
- In-memory storage for rapid development iteration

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

The application is designed as an MVP with a clear path to production deployment, emphasizing developer experience, type safety, and real-time capabilities essential for operational dashboards.