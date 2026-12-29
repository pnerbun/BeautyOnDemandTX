# Status

This file is public. Keep customer details and private business information out of it.

_Last updated: December 29, 2026_

## Where things stand
- The site is live at beautyondemandtx.com and deploys from `main`.
- The contact form sends two emails: the inquiry to Elizabeth and a confirmation to the customer. Both were confirmed working on December 29, 2026.
- Vercel Web Analytics is installed.

## Decisions
- Email only for inquiries. Text alerts were removed on December 29, 2026 because Elizabeth doesn't need them.
- Rejected form submissions always show a visible error, so a real customer is never silently dropped.

## Known issues
- `npm run lint` reports one older error in `components/layout/Header.tsx`. The `lib/blog.ts` error was fixed on December 29, 2026.
- `npm run build` could not fetch Google Fonts in the current environment; retry in a network-enabled environment.

## Next
- Nothing in progress.
