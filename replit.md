# Boolean Expression Simplifier

## Overview

A modern web application for Boolean algebra simplification that provides comprehensive tools for digital logic design and analysis. The application accepts truth tables as input and generates simplified Boolean expressions in both Sum of Products (SOP) and Product of Sums (POS) forms, along with Karnaugh map visualizations, Verilog code generation, and detailed circuit analysis.

The tool is designed for students, educators, and engineers working with digital logic circuits, offering both educational insights through step-by-step minimization processes and practical outputs like synthesizable Verilog code.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend uses a modern React-based stack with TypeScript for type safety and component-driven development. The UI is built with shadcn/ui components providing a consistent design system based on Radix UI primitives and styled with Tailwind CSS. The application follows a single-page application (SPA) pattern with client-side routing handled by Wouter for lightweight navigation.

State management is handled through React hooks for local component state and TanStack Query for server state management, providing caching, background updates, and optimistic updates. The frontend communicates with the backend through REST API calls with proper error handling and loading states.

### Backend Architecture
The backend is built with Express.js running on Node.js, providing a RESTful API for Boolean expression processing. The server follows a stateless design pattern where all computation happens in real-time without persistent storage requirements. The core business logic is encapsulated in service classes:

- `BooleanSimplifier`: Implements the Quine-McCluskey algorithm for Boolean minimization
- `VerilogGenerator`: Creates synthesizable Verilog modules and testbenches

The API endpoints are organized around resource-based routing with proper error handling, request validation using Zod schemas, and structured JSON responses.

### Data Processing Pipeline
The application processes Boolean expressions through a multi-stage pipeline:

1. **Input Validation**: Truth table data is validated against predefined schemas
2. **Expression Generation**: Original Boolean expressions are generated from truth tables
3. **Minimization**: Prime implicant identification and essential prime implicant selection
4. **Karnaugh Map Generation**: Visual representation with grouping identification
5. **Code Generation**: Verilog module and testbench creation
6. **Analysis**: Circuit complexity metrics and optimization statistics

### Component Structure
The UI is organized into specialized components for different aspects of Boolean algebra:

- Truth table input with dynamic variable management
- Karnaugh map visualization with interactive groupings
- Boolean expression display with SOP/POS toggle
- Verilog code viewer with syntax highlighting
- Analysis panel showing circuit metrics
- Example loader for common logic functions

### Build and Development Setup
The application uses Vite for fast development builds and hot module replacement. The build process compiles TypeScript, processes Tailwind CSS, and bundles the client-side application. The server uses esbuild for production compilation with ES module support.

Path aliases are configured for clean imports (`@/` for client source, `@shared/` for shared schemas), and the development environment supports both client and server hot reloading.

## External Dependencies

### Database and Storage
The application uses Drizzle ORM configured for PostgreSQL through Neon Database serverless connections. However, the current implementation operates as a stateless service without persistent data storage, processing all requests in real-time.

### UI and Styling Framework
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Radix UI**: Unstyled, accessible UI primitives for complex components
- **Lucide React**: Icon library providing consistent iconography

### Development and Build Tools
- **Vite**: Frontend build tool with fast HMR and optimized production builds
- **TypeScript**: Type safety across the entire application stack
- **Drizzle Kit**: Database schema management and migrations
- **PostCSS**: CSS processing pipeline with Tailwind integration

### Client-Side Libraries
- **TanStack Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight client-side routing
- **React Hook Form**: Form management with validation
- **Zod**: Runtime type validation and schema definition

### Server-Side Dependencies
- **Express.js**: Web application framework for Node.js
- **Connect-pg-simple**: PostgreSQL session store (configured but not actively used)
- **ESBuild**: JavaScript bundler for production server builds

### Development Environment
The application includes Replit-specific integrations for cloud development environment support, including error overlays and development banners for external access.