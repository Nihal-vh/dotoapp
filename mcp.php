<?php
declare(strict_types=1);

define('DOTO_STATELESS_API', true);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/mcp_service.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-API-Key, Mcp-Session-Id, MCP-Protocol-Version');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function extractIncomingMcpToken(): string
{
    $candidates = [
        $_SERVER['HTTP_AUTHORIZATION'] ?? '',
        $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '',
        $_SERVER['HTTP_X_API_KEY'] ?? '',
    ];

    if (function_exists('apache_request_headers')) {
        $hdrs = apache_request_headers();
        if (is_array($hdrs)) {
            foreach ($hdrs as $k => $v) {
                $lk = strtolower((string)$k);
                if ($lk === 'authorization' || $lk === 'x-api-key') {
                    $candidates[] = (string)$v;
                }
            }
        }
    }

    foreach ($candidates as $val) {
        $val = trim((string)$val);
        if ($val === '') {
            continue;
        }
        if (stripos($val, 'Bearer ') === 0) {
            return trim(substr($val, 7));
        }
        return $val;
    }

    return trim((string)($_GET['token'] ?? ''));
}

$db = Database::getInstance();
$token = extractIncomingMcpToken();
$user = authenticateMcpOrOAuthToken($db, $token);

if (!$user) {
    $resourceMetadataUrl = getAppBaseUrl() . '/.well-known/oauth-protected-resource';
    header('WWW-Authenticate: Bearer realm="DOTO MCP", resource_metadata="' . $resourceMetadataUrl . '", scope="doto:read doto:write"');
    jsonResponse([
        'jsonrpc' => '2.0',
        'id' => null,
        'error' => [
            'code' => -32001,
            'message' => 'Unauthorized. Authenticate via OAuth 2.1 or Bearer token.',
        ],
    ], 401);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    jsonResponse([
        'name' => 'doto-mcp',
        'version' => '1.0.0',
        'transport' => 'streamable-http',
        'user' => ['name' => $user['name'], 'email' => $user['email']],
        'tools_count' => count(getMcpToolsCatalog()),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse([
        'jsonrpc' => '2.0',
        'id' => null,
        'error' => ['code' => -32600, 'message' => 'Only GET and POST are supported.'],
    ], 405);
}

$rawBody = (string)file_get_contents('php://input');
$decoded = json_decode($rawBody, true);
if (!is_array($decoded)) {
    jsonResponse([
        'jsonrpc' => '2.0',
        'id' => null,
        'error' => ['code' => -32700, 'message' => 'Invalid JSON payload.'],
    ], 400);
}

$isBatch = array_is_list($decoded);
$requests = $isBatch ? $decoded : [$decoded];
$responses = [];

foreach ($requests as $req) {
    if (!is_array($req)) {
        $responses[] = ['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32600, 'message' => 'Invalid Request']];
        continue;
    }
    $res = handleMcpJsonRpcRequest($db, $user, $req);
    if ($res !== null) {
        $responses[] = $res;
    }
}

if (empty($responses)) {
    http_response_code(202);
    exit;
}

header('Content-Type: application/json; charset=utf-8');
echo json_encode($isBatch ? $responses : $responses[0], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
