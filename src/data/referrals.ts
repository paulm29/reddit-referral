import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { neon } from '@neondatabase/serverless'
import { getAuthenticatedUserId } from '@/data/auth'

const referralSchema = z.object({
  referral_id: z.number().int(),
  company: z.string(),
  title: z.string(),
  amount: z.number().int(),
  description: z.string(),
  instructions: z.string().nullable(),
  offer_url: z.string().nullable(),
  code: z.string().nullable(),
})

export type Referral = z.infer<typeof referralSchema>

const userReferralTableDataSchema = z.object({
  referral_id: z.number().int(),
  code: z.string().nullable(),
  done: z.boolean(),
})

export type UserReferralTableData = z.infer<typeof userReferralTableDataSchema>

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
      SELECT
        r.referral_id,
        r.company,
        r.title,
        r.amount,
        r.description,
        r.instructions,
        r.offer_url,
        random_code.code
      FROM public.referral AS r
      LEFT JOIN LATERAL (
        SELECT rc.code
        FROM public.referral_code AS rc
        WHERE rc.referral_id = r.referral_id
        ORDER BY random()
        LIMIT 1
      ) AS random_code ON true
      ORDER BY r.amount DESC, r.referral_id ASC
    `

    return z.array(referralSchema).parse(rows)
  }),
)

export const getReferralById = createServerFn({
  method: 'GET',
})
  .inputValidator(z.object({ referralId: z.number().int().positive() }))
  .handler(async ({ data }) =>
    Sentry.startSpan({ name: 'Load referral from Neon Postgres' }, async () => {
      const databaseUrl = process.env.DATABASE_URL

      if (!databaseUrl) {
        throw new Error('DATABASE_URL is not configured on the server')
      }

      const sql = neon(databaseUrl)
      const rows = await sql`
          SELECT
            r.referral_id,
            r.company,
            r.title,
            r.amount,
            r.description,
            r.instructions,
            r.offer_url,
            random_code.code
          FROM public.referral AS r
          LEFT JOIN LATERAL (
            SELECT rc.code
            FROM public.referral_code AS rc
            WHERE rc.referral_id = r.referral_id
            ORDER BY random()
            LIMIT 1
          ) AS random_code ON true
          WHERE r.referral_id = ${data.referralId}
          LIMIT 1
        `

      return z.array(referralSchema).parse(rows).at(0) ?? null
    }),
  )

export const getUserReferralTableData = createServerFn({
  method: 'POST',
})
  .inputValidator(z.object({ token: z.string().min(1) }))
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Load authenticated user referral table data' },
      async () => {
        const userId = await getAuthenticatedUserId(data.token)
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const sql = neon(databaseUrl)
        const rows = await sql`
          SELECT
            r.referral_id,
            user_code.code,
            COALESCE(completion.done, false) AS done
          FROM public.referral AS r
          LEFT JOIN LATERAL (
            SELECT rc.code
            FROM public.referral_code AS rc
            WHERE rc.referral_id = r.referral_id
              AND rc.user_id = ${userId}::uuid
            ORDER BY rc.referral_code_id DESC
            LIMIT 1
          ) AS user_code ON true
          LEFT JOIN public.referral_completion AS completion
            ON completion.referral_id = r.referral_id
            AND completion.user_id = ${userId}::uuid
          ORDER BY r.amount DESC, r.referral_id ASC
        `

        return z.array(userReferralTableDataSchema).parse(rows)
      },
    ),
  )

export const setUserReferralDone = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      referralId: z.number().int().positive(),
      done: z.boolean(),
      token: z.string().min(1),
    }),
  )
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Save authenticated user referral completion' },
      async () => {
        const userId = await getAuthenticatedUserId(data.token)
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const sql = neon(databaseUrl)
        const rows = await sql`
          INSERT INTO public.referral_completion (referral_id, user_id, done)
          SELECT r.referral_id, ${userId}::uuid, ${data.done}
          FROM public.referral AS r
          WHERE r.referral_id = ${data.referralId}
          ON CONFLICT (referral_id, user_id)
          DO UPDATE SET done = EXCLUDED.done, modified = CURRENT_TIMESTAMP
          RETURNING done
        `
        const completion = z
          .array(z.object({ done: z.boolean() }))
          .parse(rows)
          .at(0)

        return completion
          ? { status: 'saved' as const, done: completion.done }
          : { status: 'not-found' as const }
      },
    ),
  )

export const addUserReferralCode = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      referralId: z.number().int().positive(),
      code: z.string().trim().min(1).max(255),
      token: z.string().min(1),
    }),
  )
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Add user referral code to Neon Postgres' },
      async () => {
        const userId = await getAuthenticatedUserId(data.token)
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const sql = neon(databaseUrl)
        const insertedCodes = await sql`
        INSERT INTO public.referral_code (referral_id, user_id, code)
        SELECT ${data.referralId}, ${userId}::uuid, ${data.code}
        WHERE EXISTS (
          SELECT 1
          FROM public.referral
          WHERE referral_id = ${data.referralId}
        )
        ON CONFLICT (code) DO NOTHING
        RETURNING code
      `
        const insertedCode = z
          .array(z.object({ code: z.string() }))
          .parse(insertedCodes)
          .at(0)

        if (insertedCode) {
          return { status: 'added' as const, code: insertedCode.code }
        }

        const referrals = await sql`
        SELECT referral_id
        FROM public.referral
        WHERE referral_id = ${data.referralId}
        LIMIT 1
      `

        return referrals.length
          ? { status: 'duplicate' as const }
          : { status: 'not-found' as const }
      },
    ),
  )

export const getUserReferralCode = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      referralId: z.number().int().positive(),
      token: z.string().min(1),
    }),
  )
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Load authenticated user referral code' },
      async () => {
        const userId = await getAuthenticatedUserId(data.token)
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const sql = neon(databaseUrl)
        const rows = await sql`
          SELECT code
          FROM public.referral_code
          WHERE referral_id = ${data.referralId}
            AND user_id = ${userId}::uuid
          ORDER BY referral_code_id DESC
          LIMIT 1
        `

        return (
          z
            .array(z.object({ code: z.string() }))
            .parse(rows)
            .at(0)?.code ?? null
        )
      },
    ),
  )

export const updateUserReferralCode = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      referralId: z.number().int().positive(),
      code: z.string().trim().min(1).max(255),
      token: z.string().min(1),
    }),
  )
  .handler(async ({ data }) =>
    Sentry.startSpan(
      { name: 'Update authenticated user referral code' },
      async () => {
        const userId = await getAuthenticatedUserId(data.token)
        const databaseUrl = process.env.DATABASE_URL

        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not configured on the server')
        }

        const sql = neon(databaseUrl)
        const duplicateCodes = await sql`
          SELECT referral_code_id
          FROM public.referral_code
          WHERE code = ${data.code}
            AND referral_code_id != (
              SELECT referral_code_id
              FROM public.referral_code
              WHERE referral_id = ${data.referralId}
                AND user_id = ${userId}::uuid
              ORDER BY referral_code_id DESC
              LIMIT 1
            )
          LIMIT 1
        `

        if (duplicateCodes.length) {
          return { status: 'duplicate' as const }
        }

        const updatedCodes = await sql`
          UPDATE public.referral_code
          SET code = ${data.code}, modified = CURRENT_TIMESTAMP
          WHERE referral_code_id = (
            SELECT referral_code_id
            FROM public.referral_code
            WHERE referral_id = ${data.referralId}
              AND user_id = ${userId}::uuid
            ORDER BY referral_code_id DESC
            LIMIT 1
          )
          RETURNING code
        `
        const updatedCode = z
          .array(z.object({ code: z.string() }))
          .parse(updatedCodes)
          .at(0)

        return updatedCode
          ? { status: 'updated' as const, code: updatedCode.code }
          : { status: 'not-found' as const }
      },
    ),
  )

export const createReferral = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      token: z.string().min(1),
      company: z.string().trim().min(1).max(255),
      title: z.string().trim().min(1).max(255),
      amount: z
        .string()
        .trim()
        .min(1)
        .regex(/^\d+$/)
        .transform(Number)
        .refine(Number.isSafeInteger, 'Amount must be a safe integer')
        .pipe(z.number().int().nonnegative()),
      description: z.string().trim().min(1).max(5000),
      instructions: z.string().trim().max(5000),
      offerUrl: z.string().trim().max(2048),
    }),
  )
  .handler(async ({ data }) =>
    Sentry.startSpan({ name: 'Create referral in Neon Postgres' }, async () => {
      await getAuthenticatedUserId(data.token)
      const databaseUrl = process.env.DATABASE_URL

      if (!databaseUrl) {
        throw new Error('DATABASE_URL is not configured on the server')
      }

      const sql = neon(databaseUrl)
      const existing = await sql`
        SELECT referral_id
        FROM public.referral
        WHERE company = ${data.company}
          AND title = ${data.title}
        LIMIT 1
      `

      if (existing.length) {
        return { status: 'duplicate' as const }
      }

      const insertedReferrals = await sql`
        INSERT INTO public.referral (
          company,
          title,
          amount,
          description,
          instructions,
          offer_url
        )
        VALUES (
          ${data.company},
          ${data.title},
          ${data.amount},
          ${data.description},
          ${data.instructions || null},
          ${data.offerUrl || null}
        )
        RETURNING
          referral_id,
          company,
          title,
          amount,
          description,
          instructions,
          offer_url,
          NULL::text AS code
      `
      const referral = z.array(referralSchema).parse(insertedReferrals).at(0)

      return referral
        ? { status: 'created' as const, referral }
        : { status: 'duplicate' as const }
    }),
  )
