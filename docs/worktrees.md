# Run the web profile in parallel checkouts

Install dependencies once per checkout with `npm ci --prefix web`. Run
`npm --prefix web run dev` from each checkout and open the loopback URL printed
by Next.js. The operating system assigns a port when the server starts. Stop the
development server with Ctrl+C.

The first dev or e2e launch creates an ignored `web/.env.local` in that checkout
with an empty settings template. Existing local settings are preserved. Supply
any development settings you need in each checkout.

Run `npm run verify:web` before `npm run verify:e2e`. Playwright starts the
checkout's standalone build on its own loopback port, retries if the port is
already occupied, and stops the server when the run ends.

The dev launcher watches its working directory and stops its process group if the directory disappears. The database wrapper does the same for its child command. Prefer Ctrl+C before removing a worktree. Git removes ignored files inside the worktree when it deletes the directory, so keep important settings elsewhere.
