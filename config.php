<?php
declare(strict_types=1);

/**
 * DOTO - Database & System Configuration
 */

// Database driver: 'auto' (tries MySQL, falls back to local SQLite), 'mysql', or 'sqlite'
define('DB_DRIVER', getenv('DB_DRIVER') ?: 'auto');
define('DB_SQLITE_PATH', getenv('DB_SQLITE_PATH') ?: __DIR__ . '/database/doto.sqlite');

// MySQL settings (override via environment variables or edit here directly)
define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'doto');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');

// Application URL & Title
define('APP_NAME', 'DOTO');
define('APP_TAGLINE', 'Personal Work OS for Developers');
define('APP_TIMEZONE', getenv('APP_TIMEZONE') ?: 'UTC');

// Session config
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');
    ini_set('session.use_only_cookies', '1');
    session_start();
}

date_default_timezone_set(APP_TIMEZONE);
