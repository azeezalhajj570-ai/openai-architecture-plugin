# Architecture Project Swarm for ChatGPT

A ChatGPT Apps SDK MCP app for architecture graduation projects. It creates phased project blueprints, specialist work packets, and readiness checks, then displays the project cockpit in ChatGPT.

## Capability

- Coordinate research, programming, concept/visualization, technical review, documentation, and jury-board work.
- Keep the workflow source-aware and flag professional reviews for code, structure, MEP, fire/life safety, and permitting.
- Produce ChatGPT-ready work packets that can be completed using enabled capabilities such as web search, image generation, documents, or Canva.

The app does not silently access Canva or force ChatGPT capabilities. It does not create certified CAD/BIM, structural, MEP, or permit documents.

## Run locally

1. Run `npm install`.
2. Copy `.env.example` to `.env` and adjust values if needed.
3. Run `npm run dev`.
4. Expose `http://localhost:8787` using a public HTTPS tunnel for testing.
5. In ChatGPT Developer Mode, add an app using `https://your-tunnel-domain/mcp`.

Run `npm run check` for the TypeScript check.

## Run with Docker Compose

1. Set `APP_PUBLIC_URL` in your shell or `.env` when you have a public HTTPS domain.
2. Run `docker compose up --build -d`.
3. Check the local health endpoint at `http://localhost:8787/`.

Use `HOST_PORT` to change the external port. For ChatGPT testing or public submission, place the container behind a TLS-enabled reverse proxy and use `https://your-domain.example/mcp` as the app endpoint.

## Public launch

- Deploy to a stable public HTTPS domain and set `APP_PUBLIC_URL`.
- Add a privacy-policy URL and support contact.
- Prepare an app icon, screenshots, test prompts, and review notes.
- Test the production `/mcp` endpoint in ChatGPT Developer Mode.
- Submit through the OpenAI Platform after organization verification and Owner access are ready.

See `submission/README.md` for the deliverable checklist.

## Codex Plugin Package

This repository also includes a Codex plugin at `plugins/architecture-project-swarm`. It exposes six visible skills: project coordination, research, programming, visuals, documents, and connected-app orchestration.

The connected-app skill can use installed, authorized capabilities such as Canva, web search, image generation, and document tools. It does not bundle another provider's account or bypass that provider's authorization.

For local Codex development, the repository marketplace is `.agents/plugins/marketplace.json`. Open the plugin from this marketplace and start a new Codex task after installing or updating it.
