<?php
/**
 * Disable Classic Editor Typing Shortcuts
 *
 * @package    Disable_WP_Auto_Formatting
 * @author     Craig Simpson <csimps@gmail.com>
 * @license    GPL-2.0+
 *
 * @wordpress-plugin
 * Plugin Name:       Disable Classic Editor Typing Shortcuts
 * Plugin URI:        https://github.com/craigsimps/disable-wp-auto-formatting
 * Description:       Disables Classic Editor / TinyMCE typing shortcuts so text such as ## stays as typed. Leaves block editor typing shortcuts enabled.
 * Version:           1.0.1
 * Requires at least: 4.3
 * Requires PHP:      8.1
 * Author:            Craig Simpson
 * Text Domain:       disable-wp-auto-formatting
 * License:           GPL-2.0+
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * GitHub Plugin URI: https://github.com/craigsimps/disable-wp-auto-formatting
 */

if ( ! defined( 'WPINC' ) ) {
	die;
}

add_filter( 'tiny_mce_before_init', 'disable_mce_wptextpattern' );
/**
 * Remove the wptextpattern plugin from the TinyMCE initialization settings.
 *
 * @param array $opt TinyMCE initialization settings.
 * @return array Settings without the typing-shortcut plugin.
 */
function disable_mce_wptextpattern( $opt ) {

	if ( isset( $opt['plugins'] ) && $opt['plugins'] ) {
		$opt['plugins'] = explode( ',', $opt['plugins'] );
		$opt['plugins'] = array_diff( $opt['plugins'], array( 'wptextpattern' ) );
		$opt['plugins'] = implode( ',', $opt['plugins'] );
	}

	return $opt;
}
