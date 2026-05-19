# Syncalize Frontend - Agent Rules

## Project Context

This is the Syncalize web application built with Next.js App Router. It connects to the backend API to display unified calendar views from Google, Microsoft, and Apple accounts.

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- Framer Motion
- Apollo Client (GraphQL)
- Zustand (state management)
- TanStack Query (server state)

## Important Notes

<!-- BEGIN:nextjs-agent-rules -->
This is NOT the Next.js you know.

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── components/       # Reusable UI components
├── features/         # Feature-based modules
├── hooks/            # Custom React hooks
├── services/         # API services (GraphQL)
├── lib/              # Utilities
├── store/            # Zustand stores
├── types/            # TypeScript types
├── animations/       # Framer Motion animations
├── providers/        # React context providers
└── styles/           # Global styles
```

## API Configuration

- GraphQL Endpoint: `process.env.NEXT_PUBLIC_API_URL`
- Default: `http://localhost:4000/graphql`

## OAuth Configuration

- Google: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- Microsoft: `NEXT_PUBLIC_MICROSOFT_CLIENT_ID`
- Apple: `NEXT_PUBLIC_APPLE_CLIENT_ID`

## Key Rules

1. Use Tailwind CSS for all styling
2. Use Framer Motion for animations (prefer spring over ease)
3. Use Server Components when possible
4. Use TanStack Query for server state
5. Use Zustand for global client state
6. Follow the component rules in `.ai-rules.md`
7. Use class-variance-authority for component variants
8. Support dark mode in all components