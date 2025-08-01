# SHIVA - Single Hub for Insight, Value & Action

## Overview

SHIVA is a comprehensive BPO (Business Process Outsourcing) operations dashboard designed to centralize KPI monitoring, provide real-time alerts, and deliver actionable insights for multi-site customer service management. It tracks performance across four operational sites (Palmier, Marina, Maarif, Atlas) and features a five-level hierarchical role system: CEO, Director, Activity Manager, ROP, and Supervisor.

Key Performance Indicators (KPIs) are organized into four domains:
- **Finance**: Budget, Revenue, Margin, Revenue/Budget Ratio
- **Production**: AHT, Occupancy, QA Score
- **RH**: Hours worked, Productivity, Availability, Absenteeism
- **Quality**: Customer Satisfaction, Process Compliance

The application supports full role-based access with adaptive navigation, authentic BPO data integration, and maintains 30 days of historical KPI data with PostgreSQL persistence. Its business vision is to empower BPO executives and managers with a unified platform for strategic oversight and operational excellence, enhancing decision-making and driving performance across distributed sites.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application uses a modern full-stack TypeScript architecture built as a monorepo.

**Tech Stack:**
-   **Frontend**: React 18 + TypeScript + Vite
-   **Backend**: Express.js with TypeScript
-   **Database**: PostgreSQL with Drizzle ORM
-   **UI**: shadcn/ui components with Tailwind CSS
-   **Charts**: Recharts
-   **Real-time**: WebSocket (Socket.IO)

**Core Architectural Decisions:**
-   **Monorepo Structure**: Clear separation of concerns with `client/` for frontend, `server/` for backend, and `shared/` for common types and schema.
-   **Frontend**: Utilizes TanStack Query for server state management, Wouter for lightweight routing, and JWT-based authentication with httpOnly cookies. Features include a role simulator and an adaptive sidebar. UI/UX emphasizes a consistent, modern design with shadcn/ui components, responsive layouts, and visual effects like hover transformations.
-   **Backend**: Features a dual-layer REST API (legacy and new PostgreSQL endpoints) and a WebSocket server for live updates. Authentication middleware uses JWT verification.
-   **Database**: PostgreSQL with Drizzle ORM provides type-safe operations, supporting a schema with sites, activities, KPI records, and thresholds, designed for efficient queries and scaling.
-   **Data Flow**: Includes a KPI data pipeline for generation, storage, aggregation, and visualization, and an alert system for threshold-based notifications via WebSockets.
-   **Hierarchical Architecture**: Implements a 5-level functional hierarchy with distinct dashboards and filtered data views based on user roles (CEO, Director, etc.), enabled by an AutoRouter for role-based navigation and context filtering.
-   **Monetary Conversion**: All financial amounts are consistently converted from MAD to EUR.
-   **Dynamic Data Ingestion**: Supports dynamic Google Sheets exploration and import, automatically inferring data types and creating/modifying PostgreSQL tables.

## External Dependencies

-   **@neondatabase/serverless**: PostgreSQL connection (configured for future use)
-   **drizzle-orm**: Type-safe ORM for database operations
-   **socket.io**: Real-time WebSocket communication
-   **jsonwebtoken**: JWT authentication
-   **bcryptjs**: Password hashing
-   **@radix-ui/***: Accessible UI primitives for shadcn/ui components
-   **recharts**: Chart library for data visualization
-   **tailwindcss**: Utility-first CSS framework
-   **lucide-react**: Icon library
-   **OpenAI API**: For the contextual AI Assistant.