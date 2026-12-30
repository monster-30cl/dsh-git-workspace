# Packaging and provenance

The repository commits the runtime files that Desktop installs. `packages/controller/lib` comes from the dsh Git Workspace controller build. `vendor/git-review` comes from the dsh Git review package build. `scripts/build.mjs` combines that review client with the repository-owned branch panel and writes `packages/panel/lib`.

The `source` directory preserves the matching controller and review source snapshot for audit. The standalone build does not compile those TypeScript sources because the dsh Typert and client bundlers are repository-level generators. Update the source snapshot and compiled inputs together from one verified dsh revision, then run `pnpm run check` and commit every changed runtime file.

`pnpm run pack:release` runs the build and wiring verification before creating the tarball. The root package bundles the two local runtime packages so an installed tarball does not retain `file:` dependencies on the source checkout.

## npm release setup

For the first release, use an npm account with publish access to the `@monster-30cl` scope. Run `pnpm run pack:release` and publish the resulting archive with `npm publish ./monster-30cl-dsh-git-workspace-0.2.3.tgz --access public --registry=https://registry.npmjs.org/`. Substitute the actual version when starting with a later release.

In the npm package settings, configure a [GitHub Actions trusted publisher](https://docs.npmjs.com/trusted-publishers/) for owner `monster-30cl`, repository `dsh-git-workspace`, and workflow `release.yml`. Leave the environment blank. The workflow uses GitHub OIDC.

For each release, match the versions in all three manifests and push a matching `vX.Y.Z` tag. The workflow tests the archive in an isolated directory and checks each destination before publishing. An existing GitHub Release skips the GitHub upload. An existing npm version skips npm publication. If either lookup fails, the workflow reports the error. Prereleases use the `next` dist-tag.

To reserve a version for manual npm publication, set the repository variable `NPM_BOOTSTRAP_VERSION` to the version without the leading `v` before pushing the tag.
