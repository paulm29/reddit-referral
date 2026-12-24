import { createRemoteJWKSet, jwtVerify } from 'jose'
import { z } from 'zod'

let remoteJwks: ReturnType<typeof createRemoteJWKSet> | undefined

function getRemoteJwks() {
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL

  if (!jwksUrl) {
    throw new Error('NEON_AUTH_JWKS_URL is not configured on the server')
  }

  remoteJwks ??= createRemoteJWKSet(new URL(jwksUrl))
  return remoteJwks
}

export async function getAuthenticatedUserId(token: string) {
  const authBaseUrl = process.env.NEON_AUTH_BASE_URL

  if (!authBaseUrl) {
    throw new Error('NEON_AUTH_BASE_URL is not configured on the server')
  }

  const { payload } = await jwtVerify(token, getRemoteJwks(), {
    issuer: new URL(authBaseUrl).origin,
  })

  return z.string().uuid().parse(payload.sub)
}
