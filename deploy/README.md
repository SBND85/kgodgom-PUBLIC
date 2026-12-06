# Ask GodGom worker

Static files live in `../homepage` (no build). This Worker serves those files and the API:

- `POST /api/chat` — conversation
- `POST /api/lens`, `/api/medicine`, `/api/phrasecard` — one-shot tools
- `GET /api/health`
- `GET /api/youtube` — public Shorts from the K-GodGom channel

```bash
cd deploy
npm install
npx wrangler dev --port 8788
```

Without `ANTHROPIC_API_KEY`, `/api/health` reports `ai: false` and chat stays in the offline demo. Set the key as a Worker secret in your own account:

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

Do not commit the key, a `.dev.vars` file, or production namespace ids.

`YT_REGISTRY` (a KV namespace) is optional. It remembers public Shorts so episode numbers stay stable. `CHAT_LIMITER` is an optional rate-limit binding. If either binding is missing, the API still responds. Create them in your account when you deploy, and keep their ids out of git.

Allowed browser origins are local development and the host that received the request.
