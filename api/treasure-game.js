// Vercel Function (Node.js). Same code as the original Next.js route, served at /api/treasure-game
const API_URL =
  process.env.GAME_API_URL ||
  'https://txs6owet18.execute-api.ap-south-1.amazonaws.com/dev/games/low/low_001';

// Fetched on the server (no CORS problem) and never cached,
// because the S3 image links expire after 30 minutes.
export async function GET() {
  try {
    const res = await fetch(API_URL, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`Game API returned ${res.status}`);
    return Response.json(await res.json());
  } catch (err) {
    const timedOut = err?.name === 'TimeoutError';
    console.error('[api/game]', err);
    return Response.json(
      { error: timedOut ? 'The game server took too long to answer.' : 'Could not reach the game server.' },
      { status: timedOut ? 504 : 502 },
    );
  }
}
