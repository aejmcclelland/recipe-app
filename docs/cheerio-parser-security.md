# Cheerio parser security bridge

Cheerio 1.2.0 is the latest published release checked on 22 December 2026. Its declared parser ranges still resolve affected versions of parse5, css-what and domutils. This project temporarily pins only those affected versions through `pnpm-workspace.yaml`:

| Affected resolution | Fixed resolution |
| --- | --- |
| parse5 7.3.0 | 8.1.1 |
| css-what 6.2.2 | 8.1.0 |
| domutils 3.2.2 | 4.1.2 |

The version-specific selectors cover the current Cheerio dependency paths, including its tree adapter, parser stream, selector engine and htmlparser2. Other direct dependencies, network helpers and earlier security overrides are unchanged. domutils brings its required DOM helper dependencies; those remain within this parser subtree.

## Compatibility patch

The fixed domutils major removed its deprecated type-guard re-exports. Cheerio's published cheerio-select 2 and css-select 5 still use them, including `isTag` on the default selector adapter. `patches/domutils@4.1.2.patch` restores those exports from domhandler in the JavaScript entry point and its declarations. It does not replace or alter the fixed parsing, traversal or text-extraction algorithms.

This is a pnpm-managed patch pinned to domutils 4.1.2. Keep the patch file, workspace entry and lockfile together. A fresh install must apply the patch; do not edit node_modules manually. No advisories are suppressed.

These overrides cross the published dependency major ranges and are a temporary compatibility bridge. Use the project's supported Node 22 or 24 runtime, which can load the fixed ESM packages through the existing CommonJS consumers. Remove the bridge when a published Cheerio/cheerio-select update supports the fixed packages, after rerunning the parser fixtures, import security checks, type checking and production build.

## Validation

`tests/unit/scraper-parsers.ts` exercises the actual three scraper implementations with local HTML responses, parser error handling, malformed Unicode, deep markup, deep selector parse/serialize handling and structural delimiter escaping, and ESM/CommonJS selector compatibility. Existing import security tests cover authorization, URL validation, rate limiting and explicit-save ownership.

Run the focused checks with Node 24:

```sh
pnpm exec node --experimental-test-module-mocks --import tsx --test tests/unit/scraper-parsers.ts tests/unit/import-security.ts tests/unit/scraped-ingredients.ts tests/scrape-url-validation.test.js
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm audit
```

Upstream references: [domutils 4 breaking changes](https://github.com/fb55/domutils/releases/tag/v4.0.0), [parse5 advisory](https://github.com/advisories/GHSA-wp8c-jm64-5g84), [css-what advisories](https://github.com/fb55/css-what/security/advisories), [domutils advisories](https://github.com/fb55/domutils/security/advisories).

## Remaining selector-engine limit

The patched css-what parser and serializer handle deeply nested selectors, but the unchanged cheerio-select 2 engine still recursively processes some selector trees. Passing extreme user-controlled selectors to the full Cheerio query API can still overflow its stack. The application passes only fixed selectors from the scraper source; scraped HTML is not used as a selector. Do not introduce user-supplied selectors without a separate review. This limitation is distinct from the css-what parser/serializer advisories and is not hidden by an audit exclusion.
