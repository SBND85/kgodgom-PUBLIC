# K-GodGom

GodGom is a gat-wearing Korean bear. This repository is the public character site and **Ask GodGom**, a no-sign-up web helper for visitors to Korea: chat, survival cards, place stories, and three small tools (menu and sign photos, medicine labels, pocket phrase cards).

갓곰은 갓을 쓴 한국 곰 캐릭터이고, Ask GodGom은 회원가입 없이 한국 여행 질문을 돕는 웹 앱입니다.

## What's here

| Path | What |
|---|---|
| `homepage/` | Static character site. `index.html` is the home page. `homepage/app/` is Ask GodGom. |
| `deploy/` | Cloudflare Worker that serves the site and the Ask GodGom API. |
| `KGODGOM_DESIGN_SYSTEM.md` | Visual notes for the character site. |

## Run it locally

```bash
cd deploy
npm install
npx wrangler dev --port 8788
```

Open the printed local address. Without an API key, the health check reports `ai: false` and the app uses its offline demo. To enable live answers, set the Worker secret `ANTHROPIC_API_KEY` in your own Cloudflare account. Do not commit that key.

PNG, JPEG, WebP, and ICO files in this tree are base64 text. The Worker decodes them when it serves the site.

Episode numbers can use a KV namespace bound as `YT_REGISTRY`. A rate-limit binding named `CHAT_LIMITER` is also optional. Create those in your account if you want them. This tree does not include production namespace ids.

## License

MIT. See [LICENSE](LICENSE).
