# Contributing

Thanks for your interest in Lineografo. This is a prototype, so the guidance below
stays light.

## Development setup

Requirements: Node.js 20+ and npm.

```bash
# Web app
cd apps/web
npm install
npm run dev        # http://localhost:3000

# Backend (in a second terminal)
cd backend
npm install
npm run dev        # http://localhost:3333
```

The web app reaches the backend through `NEXT_PUBLIC_API_URL`
(default `http://localhost:3333`).

## Before you open a pull request

- Run the linter in the package you touched: `npm run lint`.
- Run the build for the web app if you changed it: `cd apps/web && npm run build`.
- Keep changes focused; avoid unrelated refactors in the same pull request.

## Conventions

- The product interface and in-app copy are in Italian; source code, comments and
  documentation are in English.
- Use the MUI `sx` prop for styling so the types stay aligned.
- Respect the design decisions of the project: light paper/ink theme, a finite feed,
  no vanity metrics, no infinite scroll. Changes that add engagement mechanics are
  out of scope by design.

## Commit messages

Write clear, imperative commit messages (for example, "Add room icon drawer"). One
logical change per commit where possible.

## Reporting issues

Use the issue templates under `.github/ISSUE_TEMPLATE`. For privacy-related requests,
use the contact address described in [docs/privacy/privacy-center.md](docs/privacy/privacy-center.md).

## License

By contributing, you agree that your contributions are licensed under the GNU Affero
General Public License v3.0 (see [LICENSE](LICENSE)).
