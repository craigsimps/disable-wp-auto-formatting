<?php
/**
 * Regression coverage for the editor initialization filter.
 *
 * @package Disable_WP_Auto_Formatting
 */

use Brain\Monkey;
use PHPUnit\Framework\TestCase;

/** Tests exercise the real editor initialization callback. */
final class FormattingTest extends TestCase {

	public static function setUpBeforeClass(): void {
		define( 'WPINC', 'wp-includes' );
	}

	protected function setUp(): void {
		parent::setUp();
		Monkey\setUp();
		require_once __DIR__ . '/../disable-wp-auto-formatting.php';
	}

	protected function tearDown(): void {
		Monkey\tearDown();
		parent::tearDown();
	}

	/**
	 * @runInSeparateProcess
	 * @preserveGlobalState disabled
	 */
	public function test_registers_the_editor_filter(): void {
		$this->assertSame( 10, has_filter( 'tiny_mce_before_init', 'disable_mce_wptextpattern' ) );
	}

	/** @dataProvider editorSettings */
	public function test_removes_only_typing_shortcuts( array $input, array $expected ): void {
		$this->assertSame( $expected, disable_mce_wptextpattern( $input ) );
	}

	public static function editorSettings(): array {
		return array(
			'shortcuts alongside other plugins' => array(
				array(
					'plugins'  => 'lists,wptextpattern,link',
					'toolbar1' => 'bold,italic',
				),
				array(
					'plugins'  => 'lists,link',
					'toolbar1' => 'bold,italic',
				),
			),
			'shortcuts only'                    => array( array( 'plugins' => 'wptextpattern' ), array( 'plugins' => '' ) ),
			'no shortcuts'                      => array( array( 'plugins' => 'lists,link' ), array( 'plugins' => 'lists,link' ) ),
			'similar plugin name'               => array( array( 'plugins' => 'customwptextpattern,wptextpattern' ), array( 'plugins' => 'customwptextpattern' ) ),
			'empty plugin string'               => array( array( 'plugins' => '' ), array( 'plugins' => '' ) ),
			'missing plugin setting'            => array( array( 'toolbar1' => 'bold' ), array( 'toolbar1' => 'bold' ) ),
		);
	}
}
