/**
 * Same-origin proxy for JSON-RPC, so the provider key lives in the function's environment and
 * never reaches the bundle or the browser's network tab.
 *
 * `RPC_URL_<chainId>` holds the real endpoint, key and all. The client is pointed here by
 * setting `VITE_RPC_URL_<chainId>=/api/rpc/<chainId>`, so `src/config/rpc.ts` needs no change
 * and a chain with neither variable behaves exactly as it did before.
 *
 * This hides the key. It does not stop someone calling this path directly and spending the
 * quota, which was already possible with the key in the open.
 */

/** Far above any read or simulation this app sends, and small enough to refuse abuse cheaply. */
const MAX_BODY_BYTES = 256 * 1024

export async function POST(request) {
  // vercel.json rewrites /api/rpc/<chainId> here as ?chain=<chainId>.
  const chain = new URL(request.url).searchParams.get('chain') ?? ''
  // Digits only, so the lookup cannot be steered at any other variable in the environment.
  const target = /^\d+$/.test(chain) ? process.env[`RPC_URL_${chain}`] : undefined
  if (!target) return new Response('No RPC configured for this chain', { status: 404 })

  const body = await request.text()
  if (body.length > MAX_BODY_BYTES) return new Response('Request too large', { status: 413 })

  const upstream = await fetch(target, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  })
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'content-type': upstream.headers.get('content-type') ?? 'application/json' },
  })
}
