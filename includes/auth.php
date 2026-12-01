<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/helpers.php';

/**
 * Returns the currently authenticated user session or null.
 */
function getCurrentUser(): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }

    static $cachedUser = null;
    if ($cachedUser !== null && $cachedUser['id'] === $_SESSION['user_id']) {
        return $cachedUser;
    }

    try {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT id, email, name, avatar_url, preferences, created_at FROM users WHERE id = ? LIMIT 1');
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch();
        if ($user) {
            $cachedUser = $user;
            return $user;
        }
    } catch (PDOException $e) {
        error_log('Error fetching user: ' . $e->getMessage());
    }

    // Invalid session user
    unset($_SESSION['user_id']);
    return null;
}

/**
 * Requires authentication; redirects to login page if unauthenticated.
 */
function requireAuth(): array
{
    $user = getCurrentUser();
    if (!$user) {
        $currentUrl = $_SERVER['REQUEST_URI'] ?? 'index.php';
        redirect('login.php?redirect=' . urlencode($currentUrl));
    }
    return $user;
}

/**
 * Attempts to log in with email and password.
 */
function loginUser(string $email, string $password): bool
{
    $email = trim(strtolower($email));
    if (empty($email) || empty($password)) {
        return false;
    }

    try {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT id, email, password_hash, name FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            // Regenerate session ID to prevent fixation attacks
            session_regenerate_id(true);
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_email'] = $user['email'];
            return true;
        }
    } catch (PDOException $e) {
        error_log('Login error: ' . $e->getMessage());
    }

    return false;
}

/**
 * Registers a new user.
 */
function registerUser(string $name, string $email, string $password): array
{
    $name = trim($name);
    $email = trim(strtolower($email));

    if (empty($name)) {
        return ['success' => false, 'message' => 'Name is required.'];
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'message' => 'Please provide a valid email address.'];
    }
    if (strlen($password) < 6) {
        return ['success' => false, 'message' => 'Password must be at least 6 characters long.'];
    }

    try {
        $db = Database::getInstance();
        // Check if email already exists
        $stmt = $db->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            return ['success' => false, 'message' => 'An account with this email already exists.'];
        }

        $userId = Database::uuid();
        $hash = password_hash($password, PASSWORD_DEFAULT);

        $insertStmt = $db->prepare('INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)');
        $insertStmt->execute([$userId, $email, $hash, $name]);

        // Auto login
        session_regenerate_id(true);
        $_SESSION['user_id'] = $userId;
        $_SESSION['user_name'] = $name;
        $_SESSION['user_email'] = $email;

        return ['success' => true, 'message' => 'Account created successfully.'];
    } catch (PDOException $e) {
        error_log('Registration error: ' . $e->getMessage());
        return ['success' => false, 'message' => 'Failed to create account due to a database error.'];
    }
}

/**
 * Logs out the current user and clears session data.
 */
function logoutUser(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }
    session_destroy();
}

/**
 * Returns normalized module feature flags for a user.
 */
function getUserFeatures(?array $user): array
{
    $defaults = [
        'projects' => true,
        'goals' => true,
        'ideas' => true,
        'plan' => true,
        'learning' => true,
        'readings' => true,
        'analytics' => true,
    ];

    if (empty($user['preferences'])) {
        return $defaults;
    }

    $prefs = json_decode((string)$user['preferences'], true);
    if (!is_array($prefs) || !isset($prefs['features']) || !is_array($prefs['features'])) {
        return $defaults;
    }

    foreach ($defaults as $key => $val) {
        if (array_key_exists($key, $prefs['features'])) {
            $defaults[$key] = (bool)$prefs['features'][$key];
        }
    }

    return $defaults;
}

/**
 * Checks whether a specific optional module is enabled for the user.
 */
function hasFeature(?array $user, string $feature): bool
{
    $features = getUserFeatures($user);
    return $features[$feature] ?? true;
}
