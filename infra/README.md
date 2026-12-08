# infra

Production container for the frontend: a multi-stage build (Node 24 → `npm run build`)
whose static `dist/` is served by nginx with an SPA fallback to `index.html`.

| File | Purpose |
| --- | --- |
| `Dockerfile` | Multi-stage build. **Build context = repo root** (it copies `frontend/` and `infra/nginx.conf`). |
| `nginx.conf` | Static serving, gzip, immutable caching for `/assets/*`, no-cache `index.html`, `/healthz`, SPA fallback. |
| `docker-compose.yml` | Builds the image and exposes it on <http://localhost:8080>. |

The root `.dockerignore` keeps `node_modules`, `tools/`, `docs/` and `.claude/` out of the build context.

```bash
# from the repo root
docker compose -f infra/docker-compose.yml up --build      # → http://localhost:8080

# or plain docker
docker build -f infra/Dockerfile -t pho-thai-frontend .
docker run --rm -p 8080:80 pho-thai-frontend
```
