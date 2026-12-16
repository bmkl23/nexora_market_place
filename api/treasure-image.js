// Vercel Function (Node.js). Same code as the original Next.js route, served at /api/treasure-image
// Serves the S3 images from our own origin, so WebGL can use them as textures.
const HOSTS = new Set([
  'nexora-552940446083-ap-south-1-an.s3.ap-south-1.amazonaws.com',
  ...(process.env.IMAGE_HOSTS || '').split(',').map((h) => h.trim()).filter(Boolean),
]);

export async function GET(request) {
  let url;
  try {
    url = new URL(new URL(request.url).searchParams.get('u'));
  } catch {
    return new Response('Bad url', { status: 400 });
  }
  const localTest = url.hostname === 'localhost' && Boolean(process.env.IMAGE_HOSTS);
  if ((url.protocol !== 'https:' && !localTest) || !HOSTS.has(url.hostname)) {
    return new Response('Host not allowed', { status: 403 });
  }
  try {
    const res = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.startsWith('image/')) return new Response('Image not available', { status: 502 });
    return new Response(res.body, { headers: { 'content-type': type } });
  } catch (err) {
    console.error('[api/image]', err?.name);
    return new Response('Image timed out', { status: 504 });
  }
}
