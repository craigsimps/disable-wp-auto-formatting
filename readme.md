# Disable Classic Editor Typing Shortcuts

Previously Disable WP Auto Formatting. Disables TinyMCE's `wptextpattern` typing shortcuts: `## Heading` then Enter and `*` then Space stay as text in Classic Editor. The block editor's own shortcuts and `wpautop` are outside its scope. No settings or content changes.

Version **1.0.1** · WordPress **4.3+** · PHP **8.1+** · GPLv2 or later · Contributors: **craigsimps**

Install and activate the plugin. On current WordPress, install Classic Editor separately to use the classic post editor. See [readme.txt](readme.txt) for directory metadata, the changelog and upgrade notice.

Development checks:

```sh
composer install
composer test
composer lint
php -l disable-wp-auto-formatting.php
```

See [docs/release.md](docs/release.md) for release verification and the prepared WordPress.org SVN commit command.
