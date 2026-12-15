import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { neon } from '@neondatabase/serverless'

const referralSchema = z.object({
  referral_id: z.number().int(),
  name: z.string(),
  description: z.string(),
  code: z.string(),
})

export type Referral = z.infer<typeof referralSchema>

export const getReferrals = createServerFn({
  method: 'GET',
}).handler(async () =>
  Sentry.startSpan({ name: 'Load referrals from Neon Postgres' }, async () => {
    const databaseUrl = process.env.DATABASE_URL

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not configured on the server')
    }

    const sql = neon(databaseUrl)
    const rows = await sql`
      SELECT referral_id, name, description, code
      FROM public.referral
      ORDER BY referral_id
    `

    return z.array(referralSchema).parse(rows)
  }),
)
