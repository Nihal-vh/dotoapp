<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/**
 * PDO Database Singleton supporting MySQL and zero-config SQLite
 */
class Database
{
    private static ?PDO $instance = null;
    private static string $activeDriver = 'mysql';

    public static function getInstance(): PDO
    {
        if (self::$instance === null) {
            $driverPref = strtolower((string)DB_DRIVER);

            if ($driverPref === 'sqlite') {
                self::$instance = self::connectSqlite();
            } elseif ($driverPref === 'mysql') {
                self::$instance = self::connectMysql();
            } else {
                // 'auto': try MySQL first, fall back cleanly to local SQLite
                try {
                    self::$instance = self::connectMysql(2);
                } catch (PDOException $e) {
                    self::$instance = self::connectSqlite();
                }
            }
        }

        return self::$instance;
    }

    private static function connectMysql(int $timeoutSeconds = 5): PDO
    {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
            DB_HOST,
            DB_PORT,
            DB_NAME
        );

        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => $timeoutSeconds,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
        ];

        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        self::$activeDriver = 'mysql';
        return $pdo;
    }

    private static function connectSqlite(): PDO
    {
        $dbPath = DB_SQLITE_PATH;
        $dir = dirname($dbPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $pdo = new PDO('sqlite:' . $dbPath, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        $pdo->exec('PRAGMA foreign_keys = ON;');
        $pdo->exec('PRAGMA journal_mode = WAL;');
        $pdo->exec('PRAGMA busy_timeout = 5000;');

        // Auto-initialize SQLite schema if empty
        $check = $pdo->query("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")->fetchColumn();
        if (!$check) {
            $schemaPath = __DIR__ . '/schema_sqlite.sql';
            if (is_file($schemaPath)) {
                $sql = file_get_contents($schemaPath);
                if ($sql) {
                    $pdo->exec($sql);
                }
            }
        }

        self::$activeDriver = 'sqlite';
        return $pdo;
    }

    public static function getDriver(): string
    {
        self::getInstance();
        return self::$activeDriver;
    }

    public static function getConnection(): PDO
    {
        return self::getInstance();
    }

    /**
     * Generate standard UUID v4
     */
    public static function uuid(): string
    {
        $data = random_bytes(16);
        $data[6] = chr(ord($data[6]) & 0x0f | 0x40); // set version to 0100
        $data[8] = chr(ord($data[8]) & 0x3f | 0x80); // set bits 6-7 to 10
        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
    }

    public static function generateUuid(): string
    {
        return self::uuid();
    }
}

// Backward compatibility alias for DB class name
class_alias('Database', 'DB');
