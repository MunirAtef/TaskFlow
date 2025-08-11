# Overview

This is an Arabic document archival system for the Alexandria Traffic Office (أرشيف مكتب مدير المرور - الإسكندرية). The application is designed as a full-stack web solution for managing, scanning, and digitizing official documents with OCR capabilities. It features a React frontend with Arabic RTL support and an Express.js backend, built specifically for government document management workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with Arabic RTL layout support and Cairo font
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **File Upload**: Multer middleware for handling multipart/form-data
- **Session Management**: Express sessions with PostgreSQL storage for user authentication

## Authentication System
- **Provider**: Replit Auth integration using OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions with connect-pg-simple
- **User Management**: Role-based access control (admin/user roles)
- **Security**: HTTP-only cookies with secure session handling

## Document Processing Pipeline
- **OCR Integration**: Mock OCR service (designed for Tesseract.js integration)
- **File Types**: Support for PDF, JPEG, PNG, and TIFF formats
- **Processing**: Asynchronous document processing with configurable quality settings
- **Language Support**: Arabic text recognition with confidence scoring

## Database Schema
- **Users**: Profile information, roles, and authentication data
- **Documents**: File metadata, OCR text, categorization, and relationships
- **Folders**: Hierarchical organization system for document management
- **Audit Log**: Complete activity tracking for compliance and monitoring
- **Sessions**: Secure session storage for authentication state

## File Management
- **Storage**: Local file system with configurable upload directory
- **Security**: File type validation and size limits (10MB default)
- **Organization**: UUID-based file naming to prevent conflicts
- **Backup**: Designed for automated backup workflows

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL serverless database for cloud deployment
- **Session Store**: PostgreSQL-backed session management
- **File Storage**: Local filesystem (configurable for cloud storage)

## UI/UX Libraries
- **Component Library**: Radix UI primitives for accessible components
- **Icons**: Font Awesome for comprehensive Arabic-compatible iconography
- **Fonts**: Google Fonts (Cairo) for proper Arabic typography
- **Styling**: Tailwind CSS with custom RTL configuration

## Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: ESBuild for production bundling
- **Development**: Hot module replacement and runtime error overlay
- **Database Tooling**: Drizzle Kit for schema migrations and database management

## Authentication & Security
- **OAuth Provider**: Replit OpenID Connect for user authentication
- **Cryptography**: Node.js crypto module for secure file operations
- **Session Security**: Signed and encrypted session cookies

## Planned Integrations
- **OCR Engine**: Tesseract.js for Arabic text recognition
- **PDF Processing**: PDF manipulation and text extraction capabilities
- **Scanner Integration**: TWAIN/WIA support for direct scanner connectivity
- **Print Services**: Java Print Service API integration for document printing