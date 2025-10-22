<?php
/**
 * Plugin Name: Chaosdorf Heatmap Plugin
 * Description: Display heatmpa of Raumstatus
 * Version: 0.1.0
 * Author: 3nt3
 */

if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'wp_enqueue_scripts', function() {
    wp_enqueue_script(
        'our-heatmap-plugin',
        plugin_dir_url(__FILE__) . 'our-heatmap.js',
        '0.1.0',
        true
    );

    wp_enqueue_style(
        'our-heatmap-plugin',
        plugin_dir_url(__FILE__) . 'our-heatmap.css',
        [],
        '0.1.0'
    );
});

// Shortcode [our_heatmap]
add_shortcode( 'our_heatmap', function() {
    // return '<p>testesttest</p>';
    return '<div>
              <h2 class="widget-title">THE SPACE IS NOW <span id="raumstatus"></span></h2>
              <div id="heatmap" />
            </div>';
});
