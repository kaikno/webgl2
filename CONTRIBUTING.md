# Contributing

Use Node.js 24 and the pnpm version pinned in `package.json`. Run `pnpm install --frozen-lockfile` to install dependencies and activate Husky.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/) for commits and pull request titles. Husky formats staged files with Biome and checks the commit message. CI checks the new commits and the pull request title.

- `fix(texture): preserve alpha on upload` requests a patch.
- `feat(camera): add an orthographic projection` requests a minor release.
- `feat(renderer)!: remove the legacy resize overload` requests a major release.

Use `docs`, `test`, `refactor`, `build`, `ci` or `chore` for maintenance.
