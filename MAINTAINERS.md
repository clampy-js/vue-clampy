# Maintainer notes

## Compatibility

This package remains a Vue 2 plugin. Vue 2.7.16 is used for local tests, and
the peer range remains `^2.0.0`; Vue 3 support is intentionally not claimed.
Vue 2 is end-of-life. A Vue 3 migration should be a separate, tested change
that preserves the directive and plugin API before changing the peer range.

`@clampy-js/clampy` is pinned to the released `1.0.11` version. Dependency
updates should be audited for browser behavior and the directive smoke test
should continue to run before they are adopted.

The current dependency audit reports Vue 2's known EOL advisory, the
`vue-template-compiler` advisory, and moderate transitive advisories under the
Vue 2 test utility's formatting stack (`glob`/`minimatch`). Production-only
dependencies report no known vulnerabilities. These were recorded rather than
silently replacing Vue 2 or forcing an untested major-version update.

## Build and release

Use Node 24 and pnpm 10.8.1:

```sh
pnpm install --frozen-lockfile
pnpm check
```

The library build writes the published browser/CommonJS bundle to
`vue-clampy.js`, which is ignored in source control but included by the
package `files` list. `pnpm test:archive` builds, packs, installs the archive
in a temporary project, and checks its published entry point and directive API.

The repository's published npm version is currently `1.0.6`, while this
working tree intentionally remains `0.0.0-development`; do not infer a release
version from this modernization. The release workflow is stage-only: it
validates and uploads an npm pack artifact and does not publish.

Before enabling any publish step, separately verify npm trusted publishing,
the repository environment, and OIDC permissions. The core project's OIDC
setup has not been verified here.
