import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'
import { neon } from '@neondatabase/serverless'

export const getNeonDatabaseStatus = createServerFn({
  method: 'GET',
}).handler(async () =>
  Sentry.startSpan({ name: 'Check Neon Postgres connection' }, async () => {
    const databaseUrl = process.env.DATABASE_URL

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not configured on the server')
    }

    const sql = neon(databaseUrl)
    const rows = await sql`
      SELECT current_database() AS database, now()::text AS server_time
    `
    const row = rows[0]

    if (rows.length === 0 || !row.database || !row.server_time) {
      throw new Error('Neon Postgres returned no connection status')
    }

    return {
      database: row.database,
      serverTime: row.server_time,
    }
  }),
)
