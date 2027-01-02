# Contributing

Use Node.js 24 and the pnpm version pinned in `package.json`. Run `pnpm install --frozen-lockfile` to install dependencies and activate Husky.

## Commits

Husky formats staged files with Biome and checks [Conventional Commits](https://www.conventionalcommits.org/) locally. For example, `fix(texture): preserve alpha on upload`.

## Publish from your machine

Sign in with `npm login` using an account that can publish under `@kaikno`. For each release, use an unpublished version in `package.json`.

```sh
npm publish --dry-run
npm publish
```

Both commands build the library. Review the dry run before publishing publicly to npm.
