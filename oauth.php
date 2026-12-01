<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$db = Database::getInstance();
$baseUrl = getAppBaseUrl();
$action = (string)($_GET['action'] ?? $_POST['action'] ?? '');

// Clean path fallback if accessed directly without mod_rewrite query param
$reqPath = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '';
if ($action === '') {
    if (str_contains($reqPath, '.well-known/oauth-protected-resource')) {
        $action = 'protected_resource';
    } elseif (str_contains($reqPath, '.well-known/oauth-authorization-server') || str_contains($reqPath, '.well-known/openid-configuration')) {
        $action = 'as_metadata';
    } elseif (str_ends_with($reqPath, '/oauth/register')) {
        $action = 'register';
    } elseif (str_ends_with($reqPath, '/oauth/authorize')) {
        $action = 'authorize';
    } elseif (str_ends_with($reqPath, '/oauth/token')) {
        $action = 'token';
    }
}

function isAllowedOAuthRedirectUri(string $uri, array $registeredUris): bool
{
    if ($uri === '') {
        return false;
    }
    if (in_array($uri, $registeredUris, true)) {
        return true;
    }

    $parts = parse_url($uri);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return false;
    }
    $scheme = strtolower($parts['scheme']);
    $host = strtolower($parts['host']);

    // Allow wildcard "*" configured on manual clients only for HTTPS Google/Gemini/localhost callbacks
    if (in_array('*', $registeredUris, true)) {
        if ($scheme === 'https' && (
            $host === 'oauth-redirect.googleusercontent.com' ||
            $host === 'vertexaisearch.cloud.google.com' ||
            $host === 'gemini.google.com' ||
            str_ends_with($host, '.googleusercontent.com') ||
            str_ends_with($host, '.google.com')
        )) {
            return true;
        }
        if (($host === 'localhost' || $host === '127.0.0.1') && ($scheme === 'http' || $scheme === 'https')) {
            return true;
        }
    }

    return false;
}

function appendQueryParamsToUrl(string $url, array $params): string
{
    $sep = str_contains($url, '?') ? '&' : '?';
    return $url . $sep . http_build_query($params);
}

function extractOAuthClientCredentials(): array
{
    $clientId = trim((string)($_POST['client_id'] ?? ''));
    $clientSecret = (string)($_POST['client_secret'] ?? '');

    $authHdr = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($authHdr === '' && function_exists('apache_request_headers')) {
        $hdrs = apache_request_headers();
        if (is_array($hdrs)) {
            foreach ($hdrs as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    $authHdr = (string)$v;
                    break;
                }
            }
        }
    }

    if (stripos(trim($authHdr), 'Basic ') === 0) {
        $decoded = base64_decode(trim(substr(trim($authHdr), 6)), true);
        if (is_string($decoded) && str_contains($decoded, ':')) {
            [$bId, $bSec] = explode(':', $decoded, 2);
            if ($clientId === '') {
                $clientId = urldecode($bId);
            }
            if ($clientSecret === '') {
                $clientSecret = urldecode($bSec);
            }
        }
    }

    return [$clientId, $clientSecret];
}

// -----------------------------------------------------------------------------
// 1. RFC 9728 Protected Resource Metadata (/.well-known/oauth-protected-resource)
// -----------------------------------------------------------------------------
if ($action === 'protected_resource') {
    header('Cache-Control: no-store');
    jsonResponse([
        'resource' => $baseUrl . '/mcp.php',
        'authorization_servers' => [$baseUrl],
        'bearer_methods_supported' => ['header'],
        'scopes_supported' => ['doto:read', 'doto:write'],
        'resource_name' => 'DOTO Personal Work OS MCP',
    ]);
}

// -----------------------------------------------------------------------------
// 2. RFC 8414 Authorization Server Metadata (/.well-known/oauth-authorization-server)
// -----------------------------------------------------------------------------
if ($action === 'as_metadata') {
    header('Cache-Control: no-store');
    jsonResponse([
        'issuer' => $baseUrl,
        'authorization_endpoint' => $baseUrl . '/oauth/authorize',
        'token_endpoint' => $baseUrl . '/oauth/token',
        'registration_endpoint' => $baseUrl . '/oauth/register',
        'response_types_supported' => ['code'],
        'response_modes_supported' => ['query'],
        'grant_types_supported' => ['authorization_code', 'refresh_token'],
        'code_challenge_methods_supported' => ['S256'],
        'token_endpoint_auth_methods_supported' => ['client_secret_post', 'client_secret_basic', 'none'],
        'scopes_supported' => ['doto:read', 'doto:write'],
    ]);
}

// -----------------------------------------------------------------------------
// 3. RFC 7591 Dynamic Client Registration (POST /oauth/register)
// -----------------------------------------------------------------------------
if ($action === 'register') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['error' => 'invalid_request', 'error_description' => 'POST required'], 405);
    }

    $body = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($body)) {
        jsonResponse(['error' => 'invalid_client_metadata', 'error_description' => 'JSON body required'], 400);
    }

    $redirectUris = $body['redirect_uris'] ?? [];
    if (!is_array($redirectUris) || empty($redirectUris)) {
        jsonResponse(['error' => 'invalid_redirect_uri', 'error_description' => 'redirect_uris array is required'], 400);
    }

    $cleanUris = [];
    foreach ($redirectUris as $u) {
        $u = trim((string)$u);
        $p = parse_url($u);
        if (!is_array($p) || empty($p['scheme']) || empty($p['host'])) {
            jsonResponse(['error' => 'invalid_redirect_uri', 'error_description' => 'Malformed redirect_uri'], 400);
        }
        $scheme = strtolower($p['scheme']);
        $host = strtolower($p['host']);
        if ($scheme !== 'https' && !in_array($host, ['localhost', '127.0.0.1'], true)) {
            jsonResponse(['error' => 'invalid_redirect_uri', 'error_description' => 'redirect_uri must use HTTPS or localhost'], 400);
        }
        $cleanUris[] = $u;
    }

    $clientName = trim((string)($body['client_name'] ?? 'Gemini MCP Client'));
    if ($clientName === '') {
        $clientName = 'Gemini MCP Client';
    }
    $authMethod = (string)($body['token_endpoint_auth_method'] ?? 'client_secret_post');
    $issueSecret = ($authMethod !== 'none');

    $clientId = 'doto_client_' . bin2hex(random_bytes(12));
    $clientSecret = $issueSecret ? ('doto_secret_' . bin2hex(random_bytes(20))) : '';
    $secretHash = $issueSecret ? password_hash($clientSecret, PASSWORD_DEFAULT) : null;

    $db->prepare('INSERT INTO oauth_clients (id, user_id, client_id, client_secret_hash, client_name, redirect_uris, is_dynamic) VALUES (?, NULL, ?, ?, ?, ?, 1)')
       ->execute([Database::uuid(), $clientId, $secretHash, substr($clientName, 0, 190), json_encode($cleanUris)]);

    $resp = [
        'client_id' => $clientId,
        'client_id_issued_at' => time(),
        'client_name' => $clientName,
        'redirect_uris' => $cleanUris,
        'grant_types' => ['authorization_code', 'refresh_token'],
        'response_types' => ['code'],
        'token_endpoint_auth_method' => $issueSecret ? $authMethod : 'none',
    ];
    if ($issueSecret) {
        $resp['client_secret'] = $clientSecret;
        $resp['client_secret_expires_at'] = 0;
    }

    jsonResponse($resp, 201);
}

// -----------------------------------------------------------------------------
// 4. OAuth 2.1 Token Endpoint (POST /oauth/token)
// -----------------------------------------------------------------------------
if ($action === 'token') {
    header('Cache-Control: no-store');
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['error' => 'invalid_request', 'error_description' => 'POST required'], 405);
    }

    // Parse form-encoded or JSON body cleanly
    if (empty($_POST)) {
        $raw = (string)file_get_contents('php://input');
        if (str_contains((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
            $parsedJson = json_decode($raw, true);
            if (is_array($parsedJson)) {
                $_POST = $parsedJson;
            }
        } else {
            parse_str($raw, $_POST);
        }
    }

    [$clientId, $clientSecret] = extractOAuthClientCredentials();
    $grantType = trim((string)($_POST['grant_type'] ?? ''));

    if ($clientId === '') {
        jsonResponse(['error' => 'invalid_client', 'error_description' => 'Missing client_id'], 401);
    }

    $cStmt = $db->prepare('SELECT * FROM oauth_clients WHERE client_id = ? LIMIT 1');
    $cStmt->execute([$clientId]);
    $client = $cStmt->fetch();
    if (!$client) {
        jsonResponse(['error' => 'invalid_client', 'error_description' => 'Unknown client_id'], 401);
    }

    if (!empty($client['client_secret_hash'])) {
        if ($clientSecret === '' || !password_verify($clientSecret, (string)$client['client_secret_hash'])) {
            jsonResponse(['error' => 'invalid_client', 'error_description' => 'Invalid client_secret'], 401);
        }
    }

    if ($grantType === 'authorization_code') {
        $code = trim((string)($_POST['code'] ?? ''));
        $redirectUri = trim((string)($_POST['redirect_uri'] ?? ''));
        $codeVerifier = trim((string)($_POST['code_verifier'] ?? ''));

        if ($code === '') {
            jsonResponse(['error' => 'invalid_request', 'error_description' => 'Missing authorization code'], 400);
        }

        $codeHash = hash('sha256', $code);
        $codeStmt = $db->prepare('SELECT * FROM oauth_codes WHERE code_hash = ? LIMIT 1');
        $codeStmt->execute([$codeHash]);
        $codeRow = $codeStmt->fetch();

        if (!$codeRow || $codeRow['client_id'] !== $clientId) {
            jsonResponse(['error' => 'invalid_grant', 'error_description' => 'Invalid or expired authorization code'], 400);
        }

        // Single-use delete immediately
        $db->prepare('DELETE FROM oauth_codes WHERE id = ?')->execute([$codeRow['id']]);

        if (strtotime((string)$codeRow['expires_at']) < time()) {
            jsonResponse(['error' => 'invalid_grant', 'error_description' => 'Authorization code expired'], 400);
        }

        if ($redirectUri !== '' && $redirectUri !== $codeRow['redirect_uri']) {
            jsonResponse(['error' => 'invalid_grant', 'error_description' => 'redirect_uri mismatch'], 400);
        }

        if (!empty($codeRow['code_challenge'])) {
            $method = (string)($codeRow['code_challenge_method'] ?: 'plain');
            if ($codeVerifier === '') {
                jsonResponse(['error' => 'invalid_grant', 'error_description' => 'Missing PKCE code_verifier'], 400);
            }
            $computed = ($method === 'S256')
                ? base64UrlEncode(hash('sha256', $codeVerifier, true))
                : $codeVerifier;
            if (!hash_equals((string)$codeRow['code_challenge'], $computed)) {
                jsonResponse(['error' => 'invalid_grant', 'error_description' => 'Invalid PKCE code_verifier'], 400);
            }
        }

        $uStmt = $db->prepare('SELECT id, password_hash FROM users WHERE id = ? LIMIT 1');
        $uStmt->execute([$codeRow['user_id']]);
        $userRow = $uStmt->fetch();
        if (!$userRow) {
            jsonResponse(['error' => 'invalid_grant', 'error_description' => 'User no longer exists'], 400);
        }

        $scope = (string)($codeRow['scope'] ?: 'doto:read doto:write');
        $accessToken = createOAuthJwtToken('doto_oauth_access', (string)$userRow['id'], $clientId, $scope, (string)$userRow['password_hash'], 3600);
        $refreshToken = createOAuthJwtToken('doto_oauth_refresh', (string)$userRow['id'], $clientId, $scope, (string)$userRow['password_hash'], AUTH_TTL_SECONDS);

        jsonResponse([
            'access_token' => $accessToken,
            'token_type' => 'Bearer',
            'expires_in' => 3600,
            'refresh_token' => $refreshToken,
            'scope' => $scope,
        ]);
    }

    if ($grantType === 'refresh_token') {
        $refresh = trim((string)($_POST['refresh_token'] ?? ''));
        $claims = verifyAuthJwt($refresh);
        if (!$claims || ($claims['typ'] ?? '') !== 'doto_oauth_refresh' || ($claims['cid'] ?? '') !== $clientId) {
            jsonResponse(['error' => 'invalid_grant', 'error_description' => 'Invalid or expired refresh_token'], 400);
        }

        $uStmt = $db->prepare('SELECT id, password_hash FROM users WHERE id = ? LIMIT 1');
        $uStmt->execute([(string)$claims['sub']]);
        $userRow = $uStmt->fetch();
        if (!$userRow) {
            jsonResponse(['error' => 'invalid_grant', 'error_description' => 'User no longer exists'], 400);
        }

        if (!empty($claims['pwv'])) {
            $expectedPwv = substr(hash('sha256', (string)$userRow['password_hash']), 0, 12);
            if (!hash_equals($expectedPwv, (string)$claims['pwv'])) {
                jsonResponse(['error' => 'invalid_grant', 'error_description' => 'Token invalidated by password change'], 400);
            }
        }

        $scope = (string)($claims['scope'] ?? 'doto:read doto:write');
        $accessToken = createOAuthJwtToken('doto_oauth_access', (string)$userRow['id'], $clientId, $scope, (string)$userRow['password_hash'], 3600);
        $newRefresh = createOAuthJwtToken('doto_oauth_refresh', (string)$userRow['id'], $clientId, $scope, (string)$userRow['password_hash'], AUTH_TTL_SECONDS);

        jsonResponse([
            'access_token' => $accessToken,
            'token_type' => 'Bearer',
            'expires_in' => 3600,
            'refresh_token' => $newRefresh,
            'scope' => $scope,
        ]);
    }

    jsonResponse(['error' => 'unsupported_grant_type', 'error_description' => 'Use authorization_code or refresh_token'], 400);
}

// -----------------------------------------------------------------------------
// 5. OAuth 2.1 Authorization Consent Endpoint (GET & POST /oauth/authorize)
// -----------------------------------------------------------------------------
if ($action === 'authorize') {
    $params = $_SERVER['REQUEST_METHOD'] === 'POST' ? $_POST : $_GET;
    $clientId = trim((string)($params['client_id'] ?? ''));
    $redirectUri = trim((string)($params['redirect_uri'] ?? ''));
    $responseType = trim((string)($params['response_type'] ?? 'code'));
    $state = (string)($params['state'] ?? '');
    $scope = trim((string)($params['scope'] ?? 'doto:read doto:write')) ?: 'doto:read doto:write';
    $codeChallenge = trim((string)($params['code_challenge'] ?? ''));
    $codeChallengeMethod = trim((string)($params['code_challenge_method'] ?? 'S256'));

    $cStmt = $db->prepare('SELECT * FROM oauth_clients WHERE client_id = ? LIMIT 1');
    $cStmt->execute([$clientId]);
    $client = $cStmt->fetch();

    if (!$client) {
        http_response_code(400);
        exit('Unknown OAuth client_id.');
    }

    $registeredUris = json_decode((string)$client['redirect_uris'], true);
    if (!is_array($registeredUris)) {
        $registeredUris = [];
    }
    if (!isAllowedOAuthRedirectUri($redirectUri, $registeredUris)) {
        http_response_code(400);
        exit('Unauthorized redirect_uri for this client.');
    }

    if ($responseType !== 'code') {
        $errParams = ['error' => 'unsupported_response_type'];
        if ($state !== '') $errParams['state'] = $state;
        redirect(appendQueryParamsToUrl($redirectUri, $errParams));
    }

    // Require user login first, preserving full /oauth/authorize query string cleanly
    $user = getCurrentUser();
    if (!$user) {
        $returnTo = $baseUrl . '/oauth/authorize?' . http_build_query([
            'response_type' => $responseType,
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'state' => $state,
            'scope' => $scope,
            'code_challenge' => $codeChallenge,
            'code_challenge_method' => $codeChallengeMethod,
        ]);
        redirect($baseUrl . '/login.php?redirect=' . urlencode($returnTo));
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!verifyCsrf()) {
            http_response_code(403);
            exit('Invalid CSRF token. Please go back and try again.');
        }

        if (($_POST['decision'] ?? '') !== 'approve') {
            $errParams = ['error' => 'access_denied', 'error_description' => 'User denied access'];
            if ($state !== '') $errParams['state'] = $state;
            redirect(appendQueryParamsToUrl($redirectUri, $errParams));
        }

        $code = bin2hex(random_bytes(32));
        $codeHash = hash('sha256', $code);
        $expiresAt = gmdate('Y-m-d H:i:s', time() + 300);

        $db->prepare('INSERT INTO oauth_codes (id, code_hash, client_id, user_id, redirect_uri, scope, code_challenge, code_challenge_method, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
           ->execute([
               Database::uuid(),
               $codeHash,
               $clientId,
               $user['id'],
               $redirectUri,
               $scope,
               $codeChallenge !== '' ? $codeChallenge : null,
               $codeChallenge !== '' ? $codeChallengeMethod : null,
               $expiresAt,
           ]);

        $okParams = ['code' => $code];
        if ($state !== '') {
            $okParams['state'] = $state;
        }
        redirect(appendQueryParamsToUrl($redirectUri, $okParams));
    }

    $pageTitle = 'Authorize MCP App';
    require_once __DIR__ . '/includes/header.php';
    ?>
    <div class="min-h-screen flex items-center justify-center p-4 bg-[#f4f4f5] dark:bg-[#111113]">
        <div class="w-full max-w-md rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-6 sm:p-7 space-y-5">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-2xl bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 flex items-center justify-center shrink-0">
                    <i data-lucide="shield-check" class="w-5 h-5"></i>
                </div>
                <div>
                    <h1 class="text-base font-bold text-zinc-900 dark:text-white">Connect <?= e($client['client_name']) ?></h1>
                    <p class="text-xs text-zinc-400">Signed in as <?= e($user['email']) ?></p>
                </div>
            </div>

            <div class="p-4 rounded-xl bg-zinc-50 dark:bg-[#202023] space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                <div class="font-semibold text-zinc-900 dark:text-white">Requested permissions:</div>
                <ul class="space-y-1.5 list-disc list-inside text-[11px] text-zinc-500 dark:text-zinc-400">
                    <li>Read tasks, projects, hardware parts, goals, ideas, books, and learning roadmaps</li>
                    <li>Create and edit tasks, goals, progress logs, ideas, and project items</li>
                </ul>
            </div>

            <form method="POST" action="<?= e($baseUrl) ?>/oauth/authorize" class="flex items-center gap-2.5 pt-1">
                <?= csrfField() ?>
                <input type="hidden" name="client_id" value="<?= e($clientId) ?>">
                <input type="hidden" name="redirect_uri" value="<?= e($redirectUri) ?>">
                <input type="hidden" name="response_type" value="<?= e($responseType) ?>">
                <input type="hidden" name="state" value="<?= e($state) ?>">
                <input type="hidden" name="scope" value="<?= e($scope) ?>">
                <input type="hidden" name="code_challenge" value="<?= e($codeChallenge) ?>">
                <input type="hidden" name="code_challenge_method" value="<?= e($codeChallengeMethod) ?>">

                <button type="submit" name="decision" value="deny" class="flex-1 py-2.5 px-4 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-[#202023] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer">
                    Cancel
                </button>
                <button type="submit" name="decision" value="approve" class="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer">
                    Authorize Access
                </button>
            </form>
        </div>
    </div>
    <script>document.addEventListener('DOMContentLoaded', () => { if (window.lucide) lucide.createIcons(); });</script>
    </body>
    </html>
    <?php
    exit;
}

http_response_code(404);
jsonResponse(['error' => 'not_found', 'message' => 'Unknown OAuth endpoint'], 404);
