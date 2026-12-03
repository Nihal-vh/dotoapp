<?php
declare(strict_types=1);

define('DOTO_STATELESS_API', true);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/push_service.php';

$key = trim((string)($_GET['key'] ?? ''));
if ($key === '') {
    $auth = trim((string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? ''));
    if (stripos($auth, 'Bearer ') === 0) {
        $key = trim(substr($auth, 7));
    }
}

if ($key === '') {
    jsonResponse(['success' => false, 'error' => 'Missing notification cron key.'], 401);
}

$db = Database::getInstance();
$stmt = $db->query('SELECT id, name, email, preferences FROM users');
$matchedUser = null;
while ($row = $stmt->fetch()) {
    $prefs = !empty($row['preferences']) ? (json_decode((string)$row['preferences'], true) ?: []) : [];
    $storedKey = (string)($prefs['notifications']['push_cron_key'] ?? '');
    if ($storedKey !== '' && hash_equals($storedKey, $key)) {
        $matchedUser = $row;
        break;
    }
}

if (!$matchedUser) {
    jsonResponse(['success' => false, 'error' => 'Invalid notification cron key.'], 403);
}

$force = !empty($_GET['force']);
$summary = dispatchAllDayNotificationsForUser($db, $matchedUser, $force);

jsonResponse([
    'success' => true,
    'user_id' => $matchedUser['id'],
    'timestamp' => date('c'),
    'result' => $summary,
]);
