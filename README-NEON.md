# Neon database setup

Manage the project's branches and database in the
[Neon Console](https://console.neon.tech/).

## Referral table

The public `/referrals` page reads every row from `public.referral` through a
server function. Each referral links to a detail page at
`/referrals/{referral_id}`. Anyone who visits these pages can see the referral
codes. Each referral has a required integer `amount`; the seed data uses
sample amounts of 10, 15, and 20.

To create and seed the table, select the production branch in Neon and run this
once in the SQL Editor. Copy the full [`neon.sql`](./neon.sql) file into the
editor and run it. It creates both tables and inserts the example data; it can
be rerun safely when the existing tables match this schema. It does not migrate
an existing `public.referral` table with different columns.

The `public.referral_code.user_id` column is a `uuid` foreign key to
`neon_auth."user".id`. When upgrading an existing table, its `user_id` values
must be valid UUIDs for the type conversion to succeed.
