=== Disable Classic Editor Typing Shortcuts ===
Contributors: craigsimps
Tags: classic editor, tinymce, typing shortcuts, formatting
Requires at least: 4.3
Requires PHP: 8.1
Tested up to: 7.1
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Disables Classic Editor / TinyMCE typing shortcuts so text such as ## stays as typed. Leaves block editor typing shortcuts enabled.

== Description ==

Disable Classic Editor Typing Shortcuts (previously Disable WP Auto Formatting) removes TinyMCE's `wptextpattern` plugin, which turns Markdown-style typing patterns into formatted headings and lists.

With this plugin active, typing `## Heading` then Enter, or `*` then Space, keeps the characters as text instead of creating a heading or list. The same applies to the other shortcuts supplied by `wptextpattern`.

This works in the Classic Editor and other TinyMCE editors rendered with `wp_editor()`. It does not disable the block editor's own typing shortcuts, remove `wpautop`, or change existing content. There are no settings.

To use the classic post editor on current WordPress, install and activate the Classic Editor plugin separately. This plugin does not switch editors.

== Installation ==

1. Install the plugin and activate it through the Plugins screen.
2. Open a TinyMCE editor, such as the Visual tab provided by Classic Editor. Typing shortcuts are disabled automatically.

== Changelog ==

= 1.0.1 =
* Clarify that the plugin disables Classic Editor / TinyMCE typing shortcuts and leaves the block editor's own shortcuts enabled.
* Align licence and version metadata, document PHP 8.1 as the minimum, and add automated compatibility checks.
* Keep the existing TinyMCE filter behavior unchanged.

= 1.0.0 =
* Initial release.

== Upgrade Notice ==

= 1.0.1 =
Requires PHP 8.1 or later. Clarifies Classic Editor / TinyMCE scope; the existing shortcut-disabling behavior is unchanged. Block editor shortcuts remain available.
