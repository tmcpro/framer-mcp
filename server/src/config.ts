import 'dotenv/config'; // Load variables from .env at startup

/**
 * Port for the HTTP server.
 * Defaults to 3000.
 */
export const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

/**
 * Milliseconds to wait for a plugin response before timing out.
 * Defaults to 5000.
 */
export const REQUEST_TIMEOUT_MS = process.env.REQUEST_TIMEOUT_MS ? parseInt(process.env.REQUEST_TIMEOUT_MS, 10) : 5000;

/**
 * Maximum number of pending requests allowed per user.
 * Defaults to 16.
 */
export const QUEUE_MAX = process.env.QUEUE_MAX ? parseInt(process.env.QUEUE_MAX, 10) : 16;

/**
 * Secret salt used when hashing user IDs.
 * Replace and rotate in production.
 */
export const SERVER_SALT = process.env.SERVER_SALT || 'dev-salt-change-me-in-prod';

/**
 * Milliseconds to cache responses for idempotent requests.
 * Defaults to 10 minutes.
 */
export const IDEMPOTENCY_TTL_MS = process.env.IDEMPOTENCY_TTL_MS ? parseInt(process.env.IDEMPOTENCY_TTL_MS, 10) : 10 * 60 * 1000; // 10 minutes

/**
 * Auth provider selection.
 * - legacy: require user id + secret (current behavior)
 * - none: disable server-side auth for local dev (protect via network boundary)
 * - cf-access: assume Cloudflare Access in front (no custom auth logic)
 */
export const AUTH_PROVIDER = (process.env.AUTH_PROVIDER || 'legacy') as 'legacy' | 'none' | 'cf-access';

/**
 * Optional pre-shared key for plugin registration when using AUTH_PROVIDER=psk (not enabled by default).
 * Kept for forward compatibility; unused unless explicitly wired.
 */
export const PLUGIN_PSK = process.env.PLUGIN_PSK;

/**
 * Max number of idempotency cache entries. Oldest entries are evicted when exceeded.
 */
export const MAX_IDEMPOTENCY_ENTRIES = process.env.MAX_IDEMPOTENCY_ENTRIES ? parseInt(process.env.MAX_IDEMPOTENCY_ENTRIES, 10) : 1000;
