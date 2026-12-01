# Release 1.0.1

Tracks [issue #1](https://github.com/craigsimps/disable-wp-auto-formatting/issues/1). The display name is now **Disable Classic Editor Typing Shortcuts**; the established WordPress.org slug stays `disable-wp-auto-formatting` so existing installs retain their update path. The TinyMCE filter behavior is unchanged.

The PHP header, directory readme and bundled `Licence` now consistently describe GPLv2 or later. The old bundle contained GPLv3 text despite the code's GPLv2-or-later header; the bundle now contains GPLv2 text. PHP 8.1 is the documented minimum. WordPress 4.3 remains the minimum because that introduced `wptextpattern`.

## Verification

Local checks:

```sh
composer install
composer test
composer lint
php -l disable-wp-auto-formatting.php
```

Seven PHPUnit / Brain Monkey cases cover registering the editor filter, removing `wptextpattern`, preserving unrelated plugins and settings, a similarly named plugin, and missing or empty plugin settings. They pass on PHP 8.1, 8.4 and 8.5. A deliberate mutation that retained `wptextpattern` caused three test failures; deleting the filter registration or changing its hook each caused one failure. Restoring the filter returned the suite to green. The original production file had five PHPCS errors, all documentation/spacing; the refreshed file and tests pass WordPress standards. PHP token comparison confirms that executable tokens are identical before and after this refresh when comments and whitespace are excluded.

GitHub Actions repeats PHPUnit, PHPCS and PHP syntax checks on PHP 8.1, 8.4 and 8.5, with locked Composer dependencies.

Browser verification on WordPress **7.1.5**, PHP **8.4.19**, Classic Editor **1.7.0** and Chromium **151.0.7922.34** passes:

| Scenario | Result |
| --- | --- |
| Classic Editor, plugin inactive | `## Heading` + Enter creates H2; `*` + Space creates UL |
| Classic Editor, plugin active | Both remain literal paragraph text; `wptextpattern` absent |
| Block editor, plugin active | `##` + Space still creates `core/heading`, level 2 |

The final smoke run logged no PHP warnings/errors. The test site was leased during all changes. Classic Editor was installed from WordPress.org, exercised through its actual post editor screen, then uninstalled. Temporary draft/revisions, administrator, private fixture, mail-blocking mu-plugin and this plugin's symlink were removed. Original activation state, option values, symlinks, mu-plugins and object-cache presence were restored and verified before releasing the lease. No other plugin files were changed.

Plugin Check **2.2.0**, all default checks including runtime checks, no ignored findings:

| Package | Errors | Warnings |
| --- | ---: | ---: |
| Original 1.0.0 | 1 | 3 |
| Prepared 1.0.1 release | 0 | 1 |

The original error was `outdated_tested_upto_header`; the three warnings were restricted `WP` terms in the two names and established slug. The remaining `trademarked_term` warning is for the established slug `disable-wp-auto-formatting`. Retaining it preserves existing installs' update path. Both display-name warnings are resolved. `Tested up to: 7.1` was set only after the browser tests passed; [WordPress's release archive](https://wordpress.org/download/releases/) lists 7.1.5 as the current stable release.

An intermediate scan of the development checkout found four errors for hidden/application development files and two warnings (workflow directory plus slug). These files are excluded from the actual three-file release, which was checked again without suppressions. Check the release package, not a working copy containing dependencies, test caches and CI configuration.

Machine-readable evidence: [before](verification/plugin-check-before.json), [after](verification/plugin-check-after.json), [browser](verification/browser-results.json). Initial harness issues (the block editor's iframe, TinyMCE's deferred list transformation, and sparse activation-array indices in cleanup) were diagnosed and corrected; the complete final smoke and cleanup run passed.

## Repeat the browser smoke test

On shared test installations, acquire the agreed site coordination lock before any change. Save its initial active-plugin list and the presence/values of `classic-editor-replace` and `classic-editor-allow-users`. Use only this plugin's symlink; do not change unrelated symlinks or plugins.

Install the real Classic Editor plugin from WordPress.org and activate it; select the classic editor with `classic-editor-replace=classic` and `classic-editor-allow-users=disallow`. Add a temporary `pre_wp_mail` mu-plugin that returns true before creating an administrator with an `@example.test` email and a generated password. Create a temporary draft owned by that user. Store `{ "username": "…", "password": "…", "post_id": 123 }` in a private, mode-0600 temporary JSON file outside the repository.

With Playwright and Chromium already installed:

```sh
WP_PATH=/absolute/path/to/test-wordpress \
  WP_URL=http://your-test-site.test \
  DWAF_SMOKE_FIXTURE=/absolute/path/to/private-fixture.json \
  node tests/classic-editor-smoke.mjs
```

If Playwright is installed elsewhere, set `PLAYWRIGHT_MODULE` to its absolute `index.mjs` path. The script logs in, opens the actual Classic Editor post screen with the plugin inactive and active, types heading/list shortcuts, checks TinyMCE's plugin configuration, then deactivates Classic Editor and confirms the block editor still transforms `##` + Space into an H2 block. It restores both plugins' initial activation state in `finally`; fixture cleanup is still required even if it fails.

Delete the draft (including revisions/autosaves) and temporary user, deactivate/remove the Classic Editor install, deactivate this plugin and remove only its test symlink. Restore both Classic Editor options exactly, restore Plugin Check's initial activation state and the saved `uninstall_plugins` / `recently_activated` options, and remove the temporary mail hook/private fixture. Check the original active-plugin list and symlinks, then release the lease.

## WordPress.org SVN preparation

Public read-only checkout:

```sh
svn checkout https://plugins.svn.wordpress.org/disable-wp-auto-formatting/ \
  "$HOME/Sites/wp-legacy-plugins/svn/disable-wp-auto-formatting/"
```

The release contains only `disable-wp-auto-formatting.php`, `readme.txt` and `Licence`. Development dependencies, tests, CI and repository documentation are excluded. The old checkout includes both uppercase and lowercase readme paths; remove the uppercase directory readme and both obsolete Markdown readmes when staging the release, retaining lowercase `readme.txt`.

From the checkout, the staged removals are:

```sh
cd "$HOME/Sites/wp-legacy-plugins/svn/disable-wp-auto-formatting"
svn rm --keep-local trunk/Readme.txt trunk/Readme.md trunk/readme.md
```

Remove the kept Markdown files from disk, copy the three release files into `trunk/`, and ensure the directory readme's on-disk filename is lowercase (use an intermediate filename on case-insensitive filesystems). Then:

```sh
svn cp trunk tags/1.0.1
svn status
svn diff
```

Prepared `svn status` (the tag is a local copy of the existing trunk plus the same edits/deletions):

```text
A  +    tags/1.0.1
M  +    tags/1.0.1/Licence
D  +    tags/1.0.1/Readme.md
D  +    tags/1.0.1/Readme.txt
M  +    tags/1.0.1/disable-wp-auto-formatting.php
D  +    tags/1.0.1/readme.md
M  +    tags/1.0.1/readme.txt
M       trunk/Licence
D       trunk/Readme.md
D       trunk/Readme.txt
M       trunk/disable-wp-auto-formatting.php
D       trunk/readme.md
M       trunk/readme.txt
```

Both trunk and tag contain exactly the three release files, verified byte-for-byte against this branch. There are no missing or unversioned files.

Craig runs this exact commit command himself after reviewing the GitHub PR and prepared SVN diff:

```sh
cd "$HOME/Sites/wp-legacy-plugins/svn/disable-wp-auto-formatting" && svn ci -m "Release 1.0.1: clarify Classic Editor typing shortcuts and refresh compatibility metadata"
```

No WordPress.org commit, credentials, merge or deployment is performed by this preparation.
