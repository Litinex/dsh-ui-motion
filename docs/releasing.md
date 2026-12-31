# Stable releases

The [release workflow](../.github/workflows/release.yml) runs on stable tags such as `v1.2.3`. Manual runs only build and verify. They never create a tag, upload a package or change Latest.

## Before tagging

1. Update `package.json` to the intended stable version. Synchronize the demo, CSS version comment, related assertion and previews when their displayed versions change. Keep historical verification reports tied to the version actually tested.
2. Run `npm test` with Node.js 24, npm and tar available. The release tests use isolated temporary directories and real npm archives.
3. Commit and push the reviewed changes. Run **Actions → Plugin release → Run workflow** on that branch for a dry run.

To reproduce packaging locally, start with a new output directory. Replace the example version with the one in `package.json`.

```sh
mkdir dist
npm pack --ignore-scripts --pack-destination dist
node scripts/release.mjs v1.2.3 dist/dsh-ui-motion-1.2.3.tgz
```

The checker validates the tag, package identity, filename, file list and bytes against the checkout. To ship a new runtime file, update the package contents and the checker's required files together.

## Publish and verify

Push a new tag on the reviewed commit. For example, run `git tag -a v1.2.3 -m "v1.2.3"` followed by `git push origin refs/tags/v1.2.3`. This publishes a GitHub Release. The npm registry is not used for distribution.

The workflow tests the tagged commit, packs it once and checks both archives against `SHA256SUMS`. It creates a draft with generated notes and publishes it as Latest after upload. If uploading fails, inspect the draft and its assets before retrying. Preserve existing tags and published archives.

- Keep both `dsh-ui-motion-<version>.tgz` and `dsh-ui-motion.tgz` on every stable release. The [Market catalog entry](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/data/plugins/Litinex__dsh-ui-motion.yml) needs the [stable URL](https://github.com/Litinex/dsh-ui-motion/releases/latest/download/dsh-ui-motion.tgz) for release tracking.
- Download both assets and the checksum file from the public release. Run `sha256sum --check SHA256SUMS` in the download directory or compare both `Get-FileHash -Algorithm SHA256` results on Windows.
- Test updates using an older GitHub archive URL in an isolated desktop profile. A linked checkout does not exercise the Market upgrade path. Check the installed package version, reload the client and confirm the update is no longer offered.
