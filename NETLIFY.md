VITE_NEON_AUTH_URL — build scope; use the same value as Neon’s NEON_AUTH_BASE_URL.

DATABASE_URL — Functions/runtime scope; use the pooled connection string.


To finish, set VITE_NEON_AUTH_URL to Neon’s NEON_AUTH_BASE_URL in Netlify’s production Builds scope, and add the pooled DATABASE_URL directly in the production Functions scope. Then commit and push the changes and trigger a production deploy. The public.referral table also needs to be created and seeded using the SQL from my previous message.

https://app.netlify.com/projects/reddit-referral/configuration/env 

Add the environment variables in Netlify
Open the reddit-referral Netlify project, then go to Project configuration → Environment variables. Add or edit each variable with the Production context:

VITE_NEON_AUTH_URL

Value: copy the value of NEON_AUTH_BASE_URL from your local .env file. Copy only this variable’s value—not the whole file.
Scope: Builds
This is a public URL, not a database credential.
DATABASE_URL

In Neon, open Connect for the production branch and turn on Connection pooling. Copy the pooled connection string; its hostname includes -pooler.
Scope: Functions
Enter it directly in Netlify. Don’t paste it into chat, commit it, or use DATABASE_URL_UNPOOLED.