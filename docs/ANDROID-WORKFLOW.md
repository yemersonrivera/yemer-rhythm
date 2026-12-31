# Android-first development workflow

The project is designed to be manageable from an Android phone, but building and hosting the Node server requires a remote Node.js environment.

Recommended sequence:

1. Keep source code and configuration in this GitHub repository.
2. Use a browser-based development environment that provides Node.js 22+ and a terminal.
3. Run `npm install`, then `npm run build:pack` once that script is implemented.
4. Set `PUBLIC_ADDRESS` to the deployed public HTTPS URL.
5. Start with `npm start` and check `/health`.
6. Add the server URL to Sonolus and verify the Mania engine and a test level.

Do not use GitHub Pages for this backend: it only serves static content and cannot run the Express process. No hosting provider has been selected or configured yet.
