# FoodX Frontend

Customer-facing and vendor-facing web application for FoodX, a multi-vendor restaurant ordering platform.

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- REST API integration with the FoodX NestJS backend

## MVP scope
- Restaurant discovery and menus
- Multi-restaurant cart and checkout (up to three restaurants)
- Collection-only fulfilment
- Online payment and payment at collection
- Customer order tracking
- Vendor application and restaurant management
- Admin approval workflows

## Development
Use Node.js 20.19+.

```bash
npm install
npm run dev
```

The backend API base URL is configured through `NEXT_PUBLIC_API_BASE_URL`.
