This is the Mosaic workspace dashboard, built with Next.js.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Authentication API

Set `NEXT_PUBLIC_API_URL` to the Laravel API root, including `/api`, for example:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

If it is omitted, the app sends requests to `/api` on the current origin. The
frontend expects these routes:

- `POST /login`, `POST /logout`, `POST /refresh`, and `GET /me`
- `POST /register`
- `POST /forgot-password/send-otp`
- `POST /forgot-password/verify-otp`
- `POST /forgot-password/reset-password`

The login response must include a bearer `token`, and authenticated responses
must use the `user` object returned by `/me`. The token is stored in browser
local storage, attached to API requests, refreshed once after a `401`, and
removed on logout. The Laravel API must allow the dashboard origin through CORS.

## Role management API

The roles screen uses the following routes relative to `NEXT_PUBLIC_API_URL`:

- `GET /roles`
- `GET /permissions` (returns permissions grouped by `group_name` and `permission_name`)
- `POST /role-store`
- `GET /role-edit-data/{id}`
- `PUT /role-update/{id}`
- `DELETE /role-delete/{id}`

Role actions are shown according to the current user’s `api.role.create`,
`api.role.edit`, and `api.role.destroy` permissions from `/me`.

## User management API

The users screen uses the following routes relative to `NEXT_PUBLIC_API_URL`:

- `GET /users`
- `GET /role-list` and `POST /user-store`
- `GET /user-edit-data/{id}` and `PUT /user-update/{id}`
- `DELETE /user-delete/{id}`

User actions are shown according to `api.user.create`, `api.user.edit`, and
`api.user.destroy` permissions from `/me`. Creating a user requires a role ID
and confirmed password; when editing, leave the password fields blank to keep
the current password.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
