// Local dev only: lets `npm run dev` serve /api/treasure-game and /api/treasure-image exactly like the Vercel functions do in production.
// Add to vite.config.js:   import treasureApi from './treasureDevApi'   and   plugins: [react(), treasureApi()]
export default function treasureApi() {
  return {
    name: 'treasure-dev-api',
    configureServer(server) {
      const mount = (path, file) =>
        server.middlewares.use(path, async (req, res) => {
          try {
            const mod = await server.ssrLoadModule(file)
            const r = await mod.GET(new Request('http://localhost' + path + (req.url === '/' ? '' : req.url)))
            res.statusCode = r.status
            r.headers.forEach((v, k) => res.setHeader(k, v))
            res.end(Buffer.from(await r.arrayBuffer()))
          } catch (e) {
            res.statusCode = 500
            res.end(String(e))
          }
        })
      mount('/api/treasure-game', '/api/treasure-game.js')
      mount('/api/treasure-image', '/api/treasure-image.js')
    },
  }
}
