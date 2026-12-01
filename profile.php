<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';

$user = requireAuth();
$features = getUserFeatures($user);
$mcpMeta = getUserMcpMeta($user);
$newMcpToken = $_SESSION['new_mcp_token'] ?? null;
unset($_SESSION['new_mcp_token']);
$newOAuthClient = $_SESSION['new_oauth_client'] ?? null;
unset($_SESSION['new_oauth_client']);

$oauthStmt = Database::getInstance()->prepare('SELECT id, client_id, client_name, redirect_uris, created_at FROM oauth_clients WHERE user_id = ? ORDER BY created_at DESC');
$oauthStmt->execute([$user['id']]);
$oauthClients = $oauthStmt->fetchAll();

$scheme = isRequestHttps() ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$scriptDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/profile.php')), '/');
$mcpEndpointUrl = $scheme . '://' . $host . ($scriptDir === '' ? '' : $scriptDir) . '/mcp.php';

$dbDriver = strtoupper(Database::getDriver());

$activeNav = 'profile';
$pageTitle = 'Profile & Settings';

require_once __DIR__ . '/includes/layout-start.php';
?>

<div class="w-full max-w-4xl space-y-5 min-w-0">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 flex items-center justify-center font-bold text-base font-mono shadow-xs shrink-0">
                <?= strtoupper(substr($user['name'], 0, 1)) ?>
            </div>
            <div>
                <h1 class="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    <?= e($user['name']) ?>
                </h1>
                <p class="text-xs text-zinc-400 font-mono">
                    <?= e($user['email']) ?> &middot; Joined <?= formatDate($user['created_at'], 'M Y') ?>
                </p>
            </div>
        </div>
        <a href="logout.php" class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition cursor-pointer self-start sm:self-auto">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            <span>Sign out</span>
        </a>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <!-- Left Column: Account Details & Password -->
        <div class="space-y-5">
            <!-- Account Information -->
            <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 sm:p-6 space-y-4">
                <div class="border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
                    <h2 class="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                        <i data-lucide="user" class="w-4 h-4 text-zinc-400"></i>
                        <span>Account details</span>
                    </h2>
                    <p class="text-[11px] text-zinc-400 mt-0.5">Update your display name and login email address.</p>
                </div>

                <form action="actions.php?action=update_profile" method="POST" class="space-y-3.5">
                    <?= csrfField() ?>
                    <input type="hidden" name="redirect_to" value="profile.php">

                    <div>
                        <label for="profile-name" class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Full name</label>
                        <input id="profile-name" type="text" name="name" required value="<?= e($user['name']) ?>" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 border-0 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 focus:outline-none">
                    </div>

                    <div>
                        <label for="profile-email" class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Email address</label>
                        <input id="profile-email" type="email" name="email" required value="<?= e($user['email']) ?>" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 border-0 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 focus:outline-none">
                    </div>

                    <div class="flex justify-end pt-1">
                        <button type="submit" class="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition shadow-xs cursor-pointer active:scale-95">
                            Save account
                        </button>
                    </div>
                </form>
            </div>

            <!-- Change Password -->
            <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 sm:p-6 space-y-4">
                <div class="border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
                    <h2 class="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                        <i data-lucide="lock" class="w-4 h-4 text-zinc-400"></i>
                        <span>Change password</span>
                    </h2>
                    <p class="text-[11px] text-zinc-400 mt-0.5">Verify your current password to set a new one.</p>
                </div>

                <form action="actions.php?action=change_password" method="POST" class="space-y-3.5">
                    <?= csrfField() ?>
                    <input type="hidden" name="redirect_to" value="profile.php">

                    <div>
                        <label for="current-pw" class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Current password</label>
                        <input id="current-pw" type="password" name="current_password" required autocomplete="current-password" placeholder="••••••••" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 border-0 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 focus:outline-none">
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label for="new-pw" class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">New password</label>
                            <input id="new-pw" type="password" name="new_password" required minlength="6" autocomplete="new-password" placeholder="Min 6 chars" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 border-0 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 focus:outline-none">
                        </div>
                        <div>
                            <label for="confirm-pw" class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Confirm password</label>
                            <input id="confirm-pw" type="password" name="confirm_password" required minlength="6" autocomplete="new-password" placeholder="Repeat password" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-900 dark:text-white rounded-xl px-3.5 py-2.5 border-0 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 focus:outline-none">
                        </div>
                    </div>

                    <div class="flex justify-end pt-1">
                        <button type="submit" class="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition shadow-xs cursor-pointer active:scale-95">
                            Update password
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Right Column: Workspace Module Toggles & App Status -->
        <div class="space-y-5">
            <!-- Module Toggles -->
            <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 sm:p-6 space-y-4">
                <div class="border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
                    <h2 class="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                        <i data-lucide="sliders-horizontal" class="w-4 h-4 text-zinc-400"></i>
                        <span>Workspace modules</span>
                    </h2>
                    <p class="text-[11px] text-zinc-400 mt-0.5">Turn off sections you don't use to keep navigation and dashboard minimal.</p>
                </div>

                <form action="actions.php?action=update_preferences" method="POST" class="space-y-2.5">
                    <?= csrfField() ?>
                    <input type="hidden" name="redirect_to" value="profile.php">

                    <?php
                        $moduleDefs = [
                            [
                                'key' => 'projects',
                                'field' => 'feat_projects',
                                'icon' => 'folder-kanban',
                                'title' => 'Projects & Work Sessions',
                                'desc' => 'Track project milestones, hardware parts, continuity notes, and work logs.',
                            ],
                            [
                                'key' => 'habits',
                                'field' => 'feat_habits',
                                'icon' => 'repeat',
                                'title' => 'Daily Habits',
                                'desc' => 'Track daily non-negotiables like 5 AM wakeups and log reasons when missed.',
                            ],
                            [
                                'key' => 'goals',
                                'field' => 'feat_goals',
                                'icon' => 'target',
                                'title' => 'Goals & Targets',
                                'desc' => 'Short-shot targets, long-shot horizons, weight/health metrics, and steps.',
                            ],
                            [
                                'key' => 'ideas',
                                'field' => 'feat_ideas',
                                'icon' => 'lightbulb',
                                'title' => 'Ideas Scratchpad',
                                'desc' => 'Jot down raw ideas anytime and promote them into tasks, goals, or projects.',
                            ],
                            [
                                'key' => 'plan',
                                'field' => 'feat_plan',
                                'icon' => 'calendar-plus',
                                'title' => 'Plan Tomorrow',
                                'desc' => 'Evening wizard to schedule priorities for the next day.',
                            ],
                            [
                                'key' => 'learning',
                                'field' => 'feat_learning',
                                'icon' => 'graduation-cap',
                                'title' => 'Learning Roadmaps',
                                'desc' => 'Topics, courses, and timestamp bookmarks for study paths.',
                            ],
                            [
                                'key' => 'readings',
                                'field' => 'feat_readings',
                                'icon' => 'book-open',
                                'title' => 'Books & Readings',
                                'desc' => 'Visual bookshelf with covers, page progress, and goals.',
                            ],
                            [
                                'key' => 'analytics',
                                'field' => 'feat_analytics',
                                'icon' => 'bar-chart-3',
                                'title' => 'Analytics & Velocity',
                                'desc' => 'Streaks, 12-week heatmap, and 7-day execution chart.',
                            ],
                        ];
                    ?>

                    <div class="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                        <?php foreach ($moduleDefs as $mod): ?>
                            <?php $enabled = !empty($features[$mod['key']]); ?>
                            <label class="flex items-center justify-between gap-3 py-3 cursor-pointer select-none group">
                                <div class="flex items-start gap-3 min-w-0">
                                    <div class="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-[#202023] text-zinc-600 dark:text-zinc-300 flex items-center justify-center shrink-0 mt-0.5">
                                        <i data-lucide="<?= e($mod['icon']) ?>" class="w-4 h-4"></i>
                                    </div>
                                    <div class="min-w-0">
                                        <div class="text-xs font-semibold text-zinc-900 dark:text-white">
                                            <?= e($mod['title']) ?>
                                        </div>
                                        <div class="text-[11px] text-zinc-400 leading-snug">
                                            <?= e($mod['desc']) ?>
                                        </div>
                                    </div>
                                </div>

                                <div class="relative inline-flex items-center shrink-0">
                                    <input type="checkbox" name="<?= e($mod['field']) ?>" value="1" <?= $enabled ? 'checked' : '' ?> class="sr-only peer">
                                    <div class="w-10 h-6 bg-zinc-200 dark:bg-zinc-700 rounded-full peer peer-checked:bg-zinc-700 dark:peer-checked:bg-zinc-200 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:after:bg-zinc-700 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4 shadow-2xs"></div>
                                </div>
                            </label>
                        <?php endforeach; ?>
                    </div>

                    <div class="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
                        <span class="text-[11px] text-zinc-400">Daily Tasks &amp; Focus stay always on.</span>
                        <button type="submit" class="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition shadow-xs cursor-pointer active:scale-95">
                            Save modules
                        </button>
                    </div>
                </form>
            </div>

            <!-- App & PWA Info -->
            <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 sm:p-6 space-y-3">
                <h2 class="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                    <i data-lucide="smartphone" class="w-4 h-4 text-zinc-400"></i>
                    <span>App &amp; Offline Engine</span>
                </h2>
                <div class="grid grid-cols-2 gap-2.5 text-xs">
                    <div class="p-3 rounded-xl bg-zinc-50 dark:bg-[#202023]">
                        <div class="text-[10px] text-zinc-400">Database Engine</div>
                        <div class="font-mono font-semibold text-zinc-900 dark:text-white mt-0.5"><?= e($dbDriver) ?></div>
                    </div>
                    <div class="p-3 rounded-xl bg-zinc-50 dark:bg-[#202023]">
                        <div class="text-[10px] text-zinc-400">Offline Sync</div>
                        <div class="font-mono font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">PWA Ready</div>
                    </div>
                </div>
                <div class="flex flex-wrap gap-2 pt-1">
                    <a href="backups.php" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer">
                        <i data-lucide="hard-drive" class="w-3.5 h-3.5"></i>
                        <span>Backups &amp; Cloud Sync</span>
                    </a>
                    <button type="button" onclick="installDotoApp()" class="pwa-install-btn hidden px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 cursor-pointer">
                        Install Mobile App
                    </button>
                    <button type="button" onclick="toggleTheme()" class="px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-600 transition cursor-pointer">
                        Switch Light / Dark
                    </button>
                </div>
            </div>

            <!-- Gemini & MCP Integration -->
            <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 sm:p-6 space-y-4">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <h2 class="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                            <i data-lucide="cpu" class="w-4 h-4 text-zinc-400"></i>
                            <span>Gemini &amp; MCP Server</span>
                        </h2>
                        <p class="text-[11px] text-zinc-400 mt-0.5">
                            Let Gemini read, create, and edit your tasks, projects, parts, goals, ideas, and books.
                        </p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold <?= $mcpMeta['enabled'] ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400' ?>">
                        <?= $mcpMeta['enabled'] ? 'Active' : 'Off' ?>
                    </span>
                </div>

                <?php if ($newMcpToken): ?>
                    <div class="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 space-y-2">
                        <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            Copy your new MCP Bearer Token (shown once):
                        </div>
                        <div class="flex items-center gap-1.5">
                            <input type="text" readonly id="mcp-new-token" value="<?= e($newMcpToken) ?>" class="flex-1 min-w-0 rounded-lg bg-white dark:bg-[#18181b] px-2.5 py-1.5 text-[11px] font-mono text-zinc-900 dark:text-white border-0">
                            <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('mcp-new-token').value); if(window.showToast) window.showToast('MCP token copied', 'success');" class="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 cursor-pointer shrink-0">
                                Copy
                            </button>
                        </div>
                    </div>
                <?php elseif ($mcpMeta['enabled']): ?>
                    <div class="p-3 rounded-xl bg-zinc-50 dark:bg-[#202023] flex items-center justify-between gap-2 text-xs">
                        <span class="font-mono text-[11px] text-zinc-600 dark:text-zinc-300"><?= e($mcpMeta['token_preview']) ?></span>
                        <span class="text-[10px] text-zinc-400"><?= !empty($mcpMeta['created_at']) ? formatRelativeTime($mcpMeta['created_at']) : '' ?></span>
                    </div>
                <?php endif; ?>

                <div class="space-y-1.5">
                    <div class="text-[11px] font-medium text-zinc-500">Remote MCP Endpoint (HTTP POST)</div>
                    <div class="flex items-center gap-1.5">
                        <input type="text" readonly id="mcp-url-input" value="<?= e($mcpEndpointUrl) ?>" class="flex-1 min-w-0 rounded-xl bg-zinc-100/70 dark:bg-[#202023] px-3 py-1.5 text-[11px] font-mono text-zinc-700 dark:text-zinc-300 border-0">
                        <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('mcp-url-input').value); if(window.showToast) window.showToast('MCP URL copied', 'success');" class="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-zinc-100 dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 cursor-pointer shrink-0">
                            Copy
                        </button>
                    </div>
                </div>

                <?php
                    $shownToken = $newMcpToken ?: 'YOUR_DOTO_MCP_TOKEN';
                    $geminiHttpSnippet = json_encode([
                        'mcpServers' => [
                            'doto' => [
                                'httpUrl' => $mcpEndpointUrl,
                                'headers' => [
                                    'Authorization' => 'Bearer ' . $shownToken,
                                ],
                            ],
                        ],
                    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
                    $stdioBridgeSnippet = json_encode([
                        'mcpServers' => [
                            'doto' => [
                                'command' => 'php',
                                'args' => [__DIR__ . '/mcp-stdio.php'],
                                'env' => [
                                    'DOTO_MCP_URL' => $mcpEndpointUrl,
                                    'DOTO_MCP_TOKEN' => $shownToken,
                                ],
                            ],
                        ],
                    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
                ?>

                <details class="rounded-xl bg-zinc-50 dark:bg-[#202023] p-3" <?= $newMcpToken ? 'open' : '' ?>>
                    <summary class="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer select-none">
                        Gemini CLI / Antigravity Config Snippets
                    </summary>
                    <div class="mt-2.5 space-y-2.5">
                        <div>
                            <div class="flex items-center justify-between text-[10px] text-zinc-400 mb-1">
                                <span>Gemini CLI (~/.gemini/settings.json &middot; HTTP)</span>
                                <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('gemini-http-cfg').value); if(window.showToast) window.showToast('Config copied', 'success');" class="underline cursor-pointer">Copy</button>
                            </div>
                            <textarea readonly id="gemini-http-cfg" rows="7" class="w-full rounded-lg bg-white dark:bg-[#18181b] p-2.5 text-[10px] font-mono text-zinc-700 dark:text-zinc-300 border-0 focus:outline-none"><?= e((string)$geminiHttpSnippet) ?></textarea>
                        </div>
                        <div>
                            <div class="flex items-center justify-between text-[10px] text-zinc-400 mb-1">
                                <span>Antigravity / stdio Bridge (mcp_config.json)</span>
                                <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('gemini-stdio-cfg').value); if(window.showToast) window.showToast('Bridge config copied', 'success');" class="underline cursor-pointer">Copy</button>
                            </div>
                            <textarea readonly id="gemini-stdio-cfg" rows="8" class="w-full rounded-lg bg-white dark:bg-[#18181b] p-2.5 text-[10px] font-mono text-zinc-700 dark:text-zinc-300 border-0 focus:outline-none"><?= e((string)$stdioBridgeSnippet) ?></textarea>
                        </div>
                    </div>
                </details>

                <div class="flex flex-wrap items-center gap-2 pt-1">
                    <form action="actions.php?action=generate_mcp_token" method="POST">
                        <?= csrfField() ?>
                        <input type="hidden" name="redirect_to" value="profile.php">
                        <button type="submit" class="px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer">
                            <?= $mcpMeta['enabled'] ? 'Regenerate MCP Token' : 'Generate MCP Token' ?>
                        </button>
                    </form>
                    <?php if ($mcpMeta['enabled']): ?>
                        <form action="actions.php?action=revoke_mcp_token" method="POST">
                            <?= csrfField() ?>
                            <input type="hidden" name="redirect_to" value="profile.php">
                            <button type="submit" class="px-3.5 py-2 rounded-xl text-xs font-medium bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition cursor-pointer">
                                Revoke
                            </button>
                        </form>
                    <?php endif; ?>
                </div>

                <!-- Gemini Web App (OAuth 2.1 Connected Apps) -->
                <div class="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 space-y-3">
                    <div>
                        <div class="text-xs font-semibold text-zinc-900 dark:text-white">Gemini Web App &middot; OAuth 2.1 Connected App</div>
                        <p class="text-[11px] text-zinc-400 mt-0.5">
                            In Gemini &rarr; Connected Apps &rarr; <strong>+ Custom</strong>, enter the MCP URL above. Leave Additional settings blank for auto-registration, or create a Client ID &amp; Secret below.
                        </p>
                    </div>

                    <?php if ($newOAuthClient): ?>
                        <div class="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 space-y-2">
                            <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                Copy your OAuth Client credentials into Gemini (Secret shown once):
                            </div>
                            <div class="flex items-center gap-1.5">
                                <input type="text" readonly id="oauth-new-id" value="<?= e($newOAuthClient['client_id']) ?>" class="flex-1 min-w-0 rounded-lg bg-white dark:bg-[#18181b] px-2.5 py-1.5 text-[11px] font-mono text-zinc-900 dark:text-white border-0">
                                <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('oauth-new-id').value); if(window.showToast) window.showToast('Client ID copied', 'success');" class="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 cursor-pointer shrink-0">
                                    Copy ID
                                </button>
                            </div>
                            <div class="flex items-center gap-1.5">
                                <input type="text" readonly id="oauth-new-secret" value="<?= e($newOAuthClient['client_secret']) ?>" class="flex-1 min-w-0 rounded-lg bg-white dark:bg-[#18181b] px-2.5 py-1.5 text-[11px] font-mono text-zinc-900 dark:text-white border-0">
                                <button type="button" onclick="navigator.clipboard.writeText(document.getElementById('oauth-new-secret').value); if(window.showToast) window.showToast('Client Secret copied', 'success');" class="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 cursor-pointer shrink-0">
                                    Copy Secret
                                </button>
                            </div>
                        </div>
                    <?php endif; ?>

                    <?php if (!empty($oauthClients)): ?>
                        <div class="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                            <?php foreach ($oauthClients as $oc): ?>
                                <div class="py-2 flex items-center justify-between gap-2 text-xs">
                                    <div class="min-w-0">
                                        <div class="font-medium text-zinc-800 dark:text-zinc-200 truncate"><?= e($oc['client_name']) ?></div>
                                        <div class="font-mono text-[10px] text-zinc-400 truncate"><?= e($oc['client_id']) ?></div>
                                    </div>
                                    <form action="actions.php?action=delete_oauth_client" method="POST">
                                        <?= csrfField() ?>
                                        <input type="hidden" name="id" value="<?= e($oc['id']) ?>">
                                        <input type="hidden" name="redirect_to" value="profile.php">
                                        <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] text-zinc-500 hover:text-rose-500 cursor-pointer">
                                            Remove
                                        </button>
                                    </form>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>

                    <form action="actions.php?action=create_oauth_client" method="POST" class="space-y-2 p-3 rounded-xl bg-zinc-50 dark:bg-[#202023]">
                        <?= csrfField() ?>
                        <input type="hidden" name="redirect_to" value="profile.php">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input type="text" name="client_name" value="Gemini Web App" placeholder="Client name" class="rounded-lg bg-white dark:bg-[#18181b] px-2.5 py-1.5 text-xs text-zinc-900 dark:text-white border-0 focus:outline-none">
                            <input type="text" name="redirect_uri" placeholder="Redirect URI (optional · Google URIs auto-allowed)" class="rounded-lg bg-white dark:bg-[#18181b] px-2.5 py-1.5 text-xs font-mono text-zinc-900 dark:text-white border-0 focus:outline-none">
                        </div>
                        <button type="submit" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer">
                            Create Gemini OAuth Client
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>

<?php require_once __DIR__ . '/includes/layout-end.php'; ?>
