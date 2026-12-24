import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'
import { neon } from '@neondatabase/serverless'
import { z } from 'zod'
import { getAuthenticatedUserId } from '@/data/auth'

const userProfileSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string(),
  email_verified: z.boolean(),
  image: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  role: z.string().nullable(),
  banned: z.boolean().nullable(),
  ban_reason: z.string().nullable(),
  ban_expires: z.string().nullable(),
})

export type UserProfile = z.infer<typeof userProfileSchema>

const userReferralCodeSchema = z.object({
  referral_code_id: z.number().int(),
  referral_id: z.number().int(),
  company: z.string(),
  code: z.string(),
})

export type UserReferralCode = z.infer<typeof userReferralCodeSchema>

export const getCurrentUserProfile = createServerFn({
  method: 'POST',
})
  .inputValidator(z.object({ token: z.string().min(1) }))
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Load authenticated Neon Auth user' },
      async () => {
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const userId = await getAuthenticatedUserId(data.token)
        const sql = neon(databaseUrl)
        const users = await sql`
        SELECT
          id::text AS id,
          name,
          email,
          "emailVerified" AS email_verified,
          image,
          "createdAt"::text AS created_at,
          "updatedAt"::text AS updated_at,
          role,
          banned,
          "banReason" AS ban_reason,
          "banExpires"::text AS ban_expires
        FROM neon_auth."user"
        WHERE id = ${userId}::uuid
        LIMIT 1
      `
        const user = z.array(userProfileSchema).parse(users).at(0)

        if (!user) {
          throw new Error('Authenticated user was not found in Neon Auth')
        }

        return user
      },
    ),
  )

export const getCurrentUserReferralCodes = createServerFn({
  method: 'POST',
})
  .inputValidator(z.object({ token: z.string().min(1) }))
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Load authenticated user referral codes' },
      async () => {
        const userId = await getAuthenticatedUserId(data.token)
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const sql = neon(databaseUrl)
        const rows = await sql`
          SELECT
            rc.referral_code_id,
            rc.referral_id,
            r.company,
            rc.code
          FROM public.referral_code AS rc
          JOIN public.referral AS r ON r.referral_id = rc.referral_id
          WHERE rc.user_id = ${userId}::uuid
          ORDER BY rc.referral_code_id DESC
        `

        return z.array(userReferralCodeSchema).parse(rows)
      },
    ),
  )
