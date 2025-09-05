# CSU Nursing School Point Calculator

## Overview

This is a full-stack web application that calculates admission points for California State University (CSU) nursing programs. The application helps prospective nursing students evaluate their competitiveness across different CSU campuses by implementing each school's unique point calculation algorithm. Users input their academic data, healthcare experience, and select target schools to receive detailed point breakdowns and competitive assessments.

The system supports multiple CSU nursing programs including Chico, Sacramento State, East Bay, and Stanislaus, each with their own specific admission criteria and point systems. The calculator provides real-time feedback on competitive status and helps students understand where they stand in the admission process.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Single-page application using React 18 with TypeScript for type safety
- **State Management**: Local React state with React Hook Form for form handling and validation
- **Routing**: Wouter for lightweight client-side routing
- **UI Framework**: shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **Data Fetching**: TanStack Query (React Query) for server state management, caching, and API interactions
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Express.js Server**: RESTful API server handling calculation requests and school data
- **In-Memory Storage**: MemStorage class providing data persistence during runtime with pre-seeded school configurations
- **Point Calculation Engine**: Dedicated calculation service implementing school-specific algorithms for CSU Chico, Sacramento, East Bay, and Stanislaus
- **Route Structure**: Organized API endpoints for school retrieval (`/api/schools`) and point calculations (`/api/calculate`)
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Storage Solutions
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect configuration
- **Schema Design**: Structured tables for nursing schools (configurations and algorithms) and user calculations (session-based data)
- **Runtime Storage**: Memory-based storage implementation for development with pre-initialized school data
- **Migration Support**: Drizzle Kit for database schema migrations and management

### Authentication and Authorization
- **Session-based Tracking**: Calculation sessions tracked via session IDs without requiring user registration
- **Stateless Operations**: No persistent user accounts; all operations are anonymous and temporary
- **CORS Configuration**: Configured for cross-origin requests in development environment

### External Dependencies
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **Form Validation**: Zod schema validation with React Hook Form resolvers
- **Database**: Neon Database serverless PostgreSQL for production data persistence
- **Development Tools**: TypeScript compiler, ESBuild for server bundling, and Replit-specific development plugins

The application follows a monorepo structure with shared TypeScript schemas between client and server, ensuring type consistency across the full stack. The architecture supports both development and production environments with appropriate tooling and optimizations for each.