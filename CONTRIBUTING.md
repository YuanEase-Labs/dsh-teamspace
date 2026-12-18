# Contributing to Teamspace

Try a change from one of three real entry points. Create or pair a space from the DSH sidebar, use a native tool from a chat, or run the standalone LAN host. Describe the user-visible change and the check that proves it. Use synthetic content and remove device names, pairing codes, account details and local paths from screenshots.

## Local development

Use Node.js 24.22.3, npm and a compatible DSH 0.3 build. Keep test data separate from personal DSH profiles.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm test
```

The checked-in `lib/client.js` is generated from `ui/`. Run `npm run build` after any UI change and commit the result. DSH supplies React and its UI primitives. Keep membership, permissions and mutation checks on the shared hub. A local session ID must never be sent to the team hub.

## Verify the release package

On macOS or Linux with `zip`, `unzip` and `tar` installed, run these commands.

```sh
npm run package
node tests/packed.js
```

The build creates `dist/YuanEase-Teamspace.zip`, an offline plugin tarball and `dist/SHA256SUMS`. The tarball has no install-time scripts or dependencies. The certificate library is bundled with its license notices. Setting `DSH_DESKTOP_CLI` to the absolute path of the Desktop launcher also tests repeated installs in a fresh temporary desktop profile.

A manual **Teamspace CI** run also passes the Linux-built ZIP to a temporary Windows runner. It checks the pinned official Windows Desktop installer digest and signature, extracts its runtime, and runs the real offline installer twice against an isolated profile with a non-ASCII path. It also opens the packaged Desktop app with a fresh profile, skips API key setup, creates a shared document and checks a mention from another client in the UI. It runs on a Windows VM with a loopback connection. Update the version, URL and SHA-512 in `tests/desktop-windows.ps1` together when updating the tested Harness build.

## Two-client acceptance

On macOS, quit any running DSH instance, extract the generated ZIP with `unzip -oq dist/YuanEase-Teamspace.zip -d .tmp/desktop-test` and run `node tests/desktop.e2e.js` to check the installed app under /Applications. This test runs the installer against a temporary home and deletes that test profile on exit.

Install the pinned DSH CLI and pnpm into a test-only directory or point `DSH_BIN` at the Desktop CLI. Set `DSH_SPEC` to an absolute path to test the release tarball. Omitting the variable tests the local checkout.

```sh
npm install --prefix .tmp/harness --no-audit --no-fund --ignore-scripts @deepseek-ai/dsh@0.3.0-rc.4 pnpm@11.28.5
export PATH="$PWD/.tmp/harness/node_modules/.bin:$PATH"
./node_modules/.bin/playwright install chromium --only-shell
export DSH_SPEC="$PWD/dist/dsh-teamspace-0.1.0.tgz"
npm run e2e
node tests/standalone.e2e.js
```

The test boots two real DSH Web hosts and two isolated browser contexts. A local deterministic model endpoint drives the DSH approval and tool calls without using personal model credentials. It checks pairing, editing, mentions, pinned experiment evidence, issue creation, chat resumption, board controls, revocation, Office downloads, ownership transfer and recovery from a slow host. It uses loopback unless `TEAMSPACE_TEST_HOST` names an address on this machine. Never publish `.tmp/` or raw test logs.

The standalone test starts the server from the tarball. Three DSH profiles verify initial ownership, a second device for the same person, an independent coworker, selective access, mentions, automatic reconnection after restart, and device revocation.

Use a dedicated test machine for an actual cross-device trial. Verify that the second computer receives the change, cannot open somebody else's local chat and loses access after revocation. Please identify which OS and DSH versions were exercised.

## Verify the community index

The root `index.json` pins the Git commit that contains the installable source. Update the version, commit and Unix timestamp after committing the package changes. The README install URL should name the same commit. CI parses the index with the official DSH package. Do not move an existing version to a different commit.

Use `node tests/install.e2e.js` with a DSH binary and Playwright as above to test the live Discover card through installation and activation. Set `TEAMSPACE_REF` to test an index on a public candidate branch or `TEAMSPACE_INSTALL_URL` to test the Add plugin field. Run only against a trusted source. The test uses a fresh temporary profile and requires network access.

## Pull requests

Keep changes focused and add a regression test for changed behavior. Describe the goal, acceptance criteria and any manual checks. The CI jobs run the test suite on three operating systems, install a packed plugin into two DSH profiles and start an isolated Compose hub. Security reports belong in the [private channel](SECURITY.md).
