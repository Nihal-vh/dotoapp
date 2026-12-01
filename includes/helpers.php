<?php
declare(strict_types=1);

/**
 * Escapes output for safe HTML rendering.
 */
function e(?string $value): string
{
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Generates and stores a CSRF token in the session if not present.
 */
function csrfToken(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Generates an HTML hidden input for CSRF protection.
 */
function csrfField(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrfToken()) . '">';
}

/**
 * Verifies the incoming CSRF token.
 */
function verifyCsrf(): bool
{
    $token = $_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? null;
    return !empty($token) && !empty($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Emits a JSON response and exits.
 */
function jsonResponse(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Redirects to a specified URL and exits.
 */
function redirect(string $url): void
{
    header("Location: $url");
    exit;
}

/**
 * Sets a flash notification message in the session.
 */
function setFlash(string $type, string $message): void
{
    $_SESSION['flash'] = [
        'type' => $type, // 'success', 'error', 'info', 'warning'
        'message' => $message,
    ];
}

/**
 * Retrieves and clears the flash notification.
 */
function getFlash(): ?array
{
    if (isset($_SESSION['flash'])) {
        $flash = $_SESSION['flash'];
        unset($_SESSION['flash']);
        return $flash;
    }
    return null;
}

/**
 * Formats a date string safely.
 */
function formatDate(?string $date, string $format = 'M j, Y'): string
{
    if (!$date) {
        return '';
    }
    try {
        $dt = new DateTime($date);
        return $dt->format($format);
    } catch (Exception) {
        return $date;
    }
}

/**
 * Formats relative time (e.g. "2 hours ago", "yesterday", "in 3 days").
 */
function formatRelativeTime(?string $datetime): string
{
    if (!$datetime) {
        return 'Never';
    }
    try {
        $now = new DateTime();
        $ago = new DateTime($datetime);
        $diff = $now->diff($ago);

        if ($diff->days == 0) {
            if ($diff->h == 0) {
                if ($diff->i == 0) {
                    return 'just now';
                }
                return $diff->i . 'm ago';
            }
            return $diff->h . 'h ago';
        }
        if ($diff->days == 1) {
            return $ago > $now ? 'tomorrow' : 'yesterday';
        }
        if ($diff->days < 7) {
            return $diff->days . 'd ago';
        }
        if ($diff->days < 30) {
            $weeks = (int)floor($diff->days / 7);
            return $weeks . ($weeks === 1 ? 'w ago' : 'w ago');
        }
        return $ago->format('M j, Y');
    } catch (Exception) {
        return $datetime;
    }
}

/**
 * Returns formatted today date string (Y-m-d).
 */
function getTodayDate(): string
{
    return date('Y-m-d');
}

/**
 * Returns formatted tomorrow date string (Y-m-d).
 */
function getTomorrowDate(): string
{
    return date('Y-m-d', strtotime('+1 day'));
}

/**
 * Returns formatted yesterday date string (Y-m-d).
 */
function getYesterdayDate(): string
{
    return date('Y-m-d', strtotime('-1 day'));
}

/**
 * Retrieves active reminders and notification alerts for a user:
 * - Overdue incomplete tasks
 * - Tasks scheduled for today
 * - Custom scheduled reminders
 * - Stagnant in-progress project continuity alerts
 * - Evening plan-tomorrow reminder
 */
function getPendingNotifications(string $userId, ?array $userFeatures = null): array
{
    $db = Database::getInstance();
    $items = [];
    $today = getTodayDate();
    $allowProjects = $userFeatures ? ($userFeatures['projects'] ?? true) : true;
    $allowPlan = $userFeatures ? ($userFeatures['plan'] ?? true) : true;

    $prefStmt = $db->prepare('SELECT preferences FROM users WHERE id = ? LIMIT 1');
    $prefStmt->execute([$userId]);
    $rawPrefs = $prefStmt->fetchColumn();
    $userPrefs = $rawPrefs ? json_decode((string)$rawPrefs, true) : [];
    $dismissed = is_array($userPrefs['dismissed_notifications'] ?? null) ? $userPrefs['dismissed_notifications'] : [];

    // 1. Overdue tasks
    $stmt = $db->prepare('SELECT id, title, target_date, priority, project_id FROM todos WHERE user_id = ? AND target_date < ? AND completed = 0 ORDER BY target_date ASC LIMIT 10');
    $stmt->execute([$userId, $today]);
    foreach ($stmt->fetchAll() as $t) {
        $items[] = [
            'id' => 'overdue_' . $t['id'],
            'todo_id' => $t['id'],
            'type' => 'overdue',
            'title' => $t['title'],
            'subtitle' => 'Overdue since ' . formatDate($t['target_date'], 'M j'),
            'badge' => 'Overdue',
            'badge_color' => 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
            'icon' => 'alert-circle',
            'icon_color' => 'text-rose-500',
            'action_type' => 'todo',
            'action_url' => 'todos.php?date=' . urlencode($t['target_date']),
        ];
    }

    // 2. Tasks due today
    $stmt = $db->prepare('SELECT id, title, target_date, priority, project_id FROM todos WHERE user_id = ? AND target_date = ? AND completed = 0 ORDER BY (priority = "high") DESC, created_at ASC LIMIT 10');
    $stmt->execute([$userId, $today]);
    foreach ($stmt->fetchAll() as $t) {
        $items[] = [
            'id' => 'today_' . $t['id'],
            'todo_id' => $t['id'],
            'type' => 'due_today',
            'title' => $t['title'],
            'subtitle' => 'Scheduled for today (' . ucfirst($t['priority']) . ' priority)',
            'badge' => 'Today',
            'badge_color' => 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
            'icon' => 'clock',
            'icon_color' => 'text-amber-500',
            'action_type' => 'todo',
            'action_url' => 'todos.php',
        ];
    }

    // 3. Custom scheduled reminders
    $nowStr = date('Y-m-d H:i:s');
    $stmt = $db->prepare('SELECT id, todo_id, title, remind_at, action_url FROM reminders WHERE user_id = ? AND remind_at <= ? AND is_read = 0 ORDER BY remind_at DESC LIMIT 10');
    $stmt->execute([$userId, $nowStr]);
    foreach ($stmt->fetchAll() as $r) {
        $items[] = [
            'id' => 'reminder_' . $r['id'],
            'reminder_id' => $r['id'],
            'todo_id' => $r['todo_id'],
            'type' => 'reminder',
            'title' => $r['title'],
            'subtitle' => 'Reminder scheduled for ' . formatRelativeTime($r['remind_at']),
            'badge' => 'Reminder',
            'badge_color' => 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
            'icon' => 'bell-ring',
            'icon_color' => 'text-zinc-600 dark:text-zinc-400',
            'action_type' => 'reminder',
            'action_url' => $r['action_url'] ?? 'todos.php',
        ];
    }

    // 4. Stagnant Projects (> 3 days with no work session)
    if ($allowProjects) {
        $threeDaysAgo = date('Y-m-d H:i:s', strtotime('-3 days'));
        $stmt = $db->prepare('SELECT id, name, resume_next_action, last_worked_on FROM projects WHERE user_id = ? AND status = "in_progress" AND (last_worked_on IS NULL OR last_worked_on < ?) LIMIT 3');
        $stmt->execute([$userId, $threeDaysAgo]);
        foreach ($stmt->fetchAll() as $p) {
            $projKey = 'proj_' . $p['id'];
            if ((int)($dismissed[$projKey] ?? 0) > time()) {
                continue;
            }
            $items[] = [
                'id' => $projKey,
                'type' => 'project',
                'title' => 'Project Continuity: ' . $p['name'],
                'subtitle' => !empty($p['resume_next_action']) ? 'Next action: ' . $p['resume_next_action'] : 'No session logged recently',
                'badge' => 'Continuity',
                'badge_color' => 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                'icon' => 'folder-kanban',
                'icon_color' => 'text-zinc-600 dark:text-zinc-400',
                'action_type' => 'link',
                'action_url' => 'project-detail.php?id=' . urlencode($p['id']),
            ];
        }
    }

    // 5. Evening Plan-Tomorrow reminder
    $currentHour = (int)date('G');
    if ($allowPlan && $currentHour >= 17) {
        $tomorrow = getTomorrowDate();
        $planKey = 'plan_' . $tomorrow;
        if (empty($dismissed[$planKey])) {
            $tStmt = $db->prepare('SELECT COUNT(*) FROM todos WHERE user_id = ? AND target_date = ?');
            $tStmt->execute([$userId, $tomorrow]);
            $tomorrowTodosCount = (int)$tStmt->fetchColumn();
            if ($tomorrowTodosCount === 0) {
                $items[] = [
                    'id' => 'plan_tomorrow',
                    'type' => 'plan',
                    'title' => 'Plan tomorrow\'s priorities',
                    'subtitle' => 'You haven\'t scheduled any focus tasks for tomorrow yet.',
                    'badge' => 'Planning',
                    'badge_color' => 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                    'icon' => 'calendar-plus',
                    'icon_color' => 'text-emerald-500',
                    'action_type' => 'link',
                    'action_url' => 'plan-tomorrow.php',
                ];
            }
        }
    }

    return [
        'count' => count($items),
        'items' => $items,
        'overdue_count' => count(array_filter($items, fn($i) => $i['type'] === 'overdue')),
        'today_count' => count(array_filter($items, fn($i) => $i['type'] === 'due_today')),
    ];
}
