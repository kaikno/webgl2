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

## Also publish to GitHub Packages

Sign in with your GitHub username and a [classic personal access token](https://github.com/settings/tokens/new?scopes=write:packages) with `write:packages` as the password. Run these commands in a temporary directory, replacing `0.1.0` with the version already on npm.

```sh
npm login --auth-type=legacy --registry=https://npm.pkg.github.com
npm pack @kaikno/webgl2@0.1.0 --registry=https://registry.npmjs.org
npm publish ./kaikno-webgl2-0.1.0.tgz --registry=https://npm.pkg.github.com
```

This publishes the same tarball to both registries and keeps npm as the default. The package's `repository` field links it to this repository. Check the package visibility in GitHub's package settings after the first publish.
