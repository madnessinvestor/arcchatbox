# Web3 Message Sender

## Overview

This is a Web3 decentralized application (dApp) that allows users to connect their MetaMask wallet and send messages to a Solidity smart contract on the ARC Testnet blockchain. The application provides a clean, minimal interface for blockchain interactions with real-time transaction feedback and status updates.

The project follows a full-stack architecture with a React frontend using modern Web3 libraries (ethers.js) for blockchain interactions, Express backend for API services, and PostgreSQL database integration via Drizzle ORM. The UI is built with shadcn/ui components and Tailwind CSS following Web3 design patterns inspired by Uniswap and MetaMask.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast HMR (Hot Module Replacement)
- **Wouter** for lightweight client-side routing instead of React Router

**State Management & Data Fetching**
- **TanStack Query (React Query)** for server state management and API request caching
- Custom hooks pattern for encapsulating complex logic (e.g., `useWeb3` for blockchain interactions)
- Local React state for UI-specific state management

**Styling System**
- **Tailwind CSS** with custom configuration for consistent spacing, colors, and typography
- **shadcn/ui** component library (Radix UI primitives) for accessible, composable UI components
- Custom CSS variables for theming (light/dark mode support)
- Design system follows "Minimal Web3 Pattern" with emphasis on trust, clarity, and immediate feedback

**Web3 Integration**
- **ethers.js v6** for Ethereum blockchain interactions
- MetaMask wallet connection via browser ethereum provider
- Custom `useWeb3` hook managing wallet state, transactions, and blockchain communication
- Smart contract ABI integration for message sending functionality
- Support for ARC Testnet (custom network with chainId 5042002)

**Component Architecture**
- Atomic design principles with reusable UI components in `/components/ui`
- Feature-specific components in `/components` (WalletConnect, MessageForm, TransactionStatus, ContractInfo)
- Page-level components in `/pages`
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for REST API endpoints
- HTTP server creation via Node's native `http` module
- Custom logging middleware for request/response tracking
- Raw body parsing for webhook integrations (e.g., Stripe)

**Development Tooling**
- **Vite middleware mode** for seamless frontend-backend integration in development
- HMR support with custom WebSocket path (`/vite-hmr`)
- Replit-specific plugins for error overlays and dev banners

**Static File Serving**
- Production build serves compiled Vite assets from `/dist/public`
- SPA fallback to `index.html` for client-side routing

**Build Process**
- **esbuild** for server-side bundling with selective dependency bundling
- Allowlist approach for specific dependencies (database drivers, auth libraries, etc.) to reduce syscalls and improve cold start times
- Separate client and server build processes orchestrated via custom build script

### Data Storage

**Database**
- **PostgreSQL** as the primary relational database
- Connection via `DATABASE_URL` environment variable

**ORM & Schema Management**
- **Drizzle ORM** for type-safe database queries and migrations
- Schema definition in `/shared/schema.ts` for shared types between client and server
- **Drizzle-Zod** integration for runtime validation from database schemas
- Migration files managed in `/migrations` directory via `drizzle-kit`

**Current Schema**
- `users` table with UUID primary key, username (unique), and password fields
- Zod schemas generated for insert operations ensuring type safety

**Storage Interface Pattern**
- Abstracted storage interface (`IStorage`) for flexible data access
- `MemStorage` in-memory implementation for development/testing
- Designed for easy swapping to database-backed storage in production

### Authentication & Session Management

**Session Infrastructure** (Configured but not actively used)
- **express-session** with PostgreSQL session store (`connect-pg-simple`)
- Session cookies for maintaining user authentication state
- **Passport.js** with local strategy for username/password authentication

**Security Considerations**
- Password hashing support via authentication libraries
- Session-based authentication over stateless JWT for better security
- CORS configuration available for cross-origin requests

### External Dependencies

**Blockchain Network**
- **ARC Testnet** (chainId: 5042002)
- RPC endpoint: `https://5042002.rpc.thirdweb.com`
- Block explorer: `https://www.arc.network`
- Native currency: USDC (18 decimals)
- Deployed smart contract at: `0xc5bc5C2a86eC3bF0Ee70Bf13c9CE01b52Be18c6E`

**Smart Contract Interface**
- Message sending functionality via `sendMessage(string)` function
- Message retrieval via `getMessage()` view function
- `MessageSent` event emission for transaction tracking

**Third-Party Services**
- **MetaMask** browser extension required for wallet connection
- **Google Fonts** for Inter typography (design system requirement)

**NPM Packages**
- **UI Components**: Radix UI primitives (37+ component packages), embla-carousel for carousels
- **Form Handling**: react-hook-form with zod resolvers for validation
- **Utilities**: clsx, class-variance-authority for conditional styling
- **Date Handling**: date-fns for timestamp formatting
- **Development**: tsx for TypeScript execution, Replit-specific plugins

**Rate Limiting & Security**
- **express-rate-limit** configured for API endpoint protection
- Ready for integration but not currently enforced on routes

**Email & File Upload** (Available but not used)
- **nodemailer** for email sending capabilities
- **multer** for multipart form data and file uploads

**Payment Processing** (Available but not used)
- **Stripe** SDK integrated for potential payment features