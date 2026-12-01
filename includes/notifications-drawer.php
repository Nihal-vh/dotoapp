<?php
declare(strict_types=1);

// $notificationsData is passed from layout-start.php or fetched here if not set
if (!isset($notificationsData) && !empty($user['id'])) {
    $notificationsData = getPendingNotifications($user['id'], getUserFeatures($user));
}
$notifCount = $notificationsData['count'] ?? 0;
$notifItems = $notificationsData['items'] ?? [];
?>

<!-- Notifications & Reminders Slide-Over Drawer -->
<div id="notifications-drawer-backdrop" class="hidden fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex justify-end">
    <div id="notifications-drawer" class="relative w-full max-w-sm sm:max-w-md h-full bg-white dark:bg-[#18181b] shadow-2xl flex flex-col justify-between overflow-hidden border-l border-zinc-200/80 dark:border-zinc-800/80 animate-in slide-in-from-right duration-200">
        
        <!-- Drawer Header -->
        <div class="px-5 py-4 border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200">
                    <i data-lucide="bell" class="w-4 h-4"></i>
                </div>
                <div>
                    <div class="flex items-center gap-1.5">
                        <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Reminders &amp; Alerts</h3>
                        <span id="drawer-notif-badge" class="<?= $notifCount > 0 ? '' : 'hidden ' ?>px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500 text-white">
                            <?= $notifCount ?>
                        </span>
                    </div>
                    <p class="text-[11px] text-zinc-400">Overdue tasks, today's schedule &amp; continuity nudges</p>
                </div>
            </div>
            <button type="button" onclick="closeNotificationsDrawer()" class="w-7 h-7 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-600 flex items-center justify-center cursor-pointer transition">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        </div>

        <!-- Desktop Notifications Permission Bar -->
        <div class="px-5 py-2.5 bg-zinc-50 dark:bg-[#202023] border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs shrink-0">
            <div class="flex items-center gap-2">
                <i data-lucide="monitor" class="w-3.5 h-3.5 text-zinc-400"></i>
                <span class="text-[11px] text-zinc-600 dark:text-zinc-400" id="desktop-perm-status">Browser alerts</span>
            </div>
            <button type="button" onclick="requestDesktopNotificationPermission()" id="desktop-perm-btn" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer shadow-xs">
                Enable desktop alerts
            </button>
        </div>

        <!-- Reminders List -->
        <div id="notifications-list" class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            <?php if (empty($notifItems)): ?>
                <div class="py-12 text-center space-y-3">
                    <div class="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center mx-auto">
                        <i data-lucide="check-circle" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h4 class="text-xs font-semibold text-zinc-900 dark:text-white">All caught up!</h4>
                        <p class="text-xs text-zinc-400 max-w-xs mx-auto mt-1">
                            No overdue tasks or active reminders right now. You have clear focus!
                        </p>
                    </div>
                </div>
            <?php else: ?>
                <?php foreach ($notifItems as $item): ?>
                    <?php $isLinkCard = in_array($item['type'] ?? '', ['plan', 'project'], true) && !empty($item['action_url']); ?>
                    <div data-notif-card data-notif-id="<?= e($item['id']) ?>" class="p-3.5 rounded-2xl bg-zinc-50/80 dark:bg-[#202023] space-y-2.5 hover:bg-zinc-100/70 dark:hover:bg-[#27272a] transition-all duration-200">
                        <div class="flex items-start justify-between gap-2 <?= $isLinkCard ? 'cursor-pointer' : '' ?>" <?= $isLinkCard ? 'onclick="return dismissNotificationAndNavigate(event, \'' . e($item['id']) . '\', \'' . e($item['action_url']) . '\');"' : '' ?>>
                            <div class="flex items-start gap-2.5 min-w-0">
                                <div class="mt-0.5 shrink-0">
                                    <i data-lucide="<?= e($item['icon']) ?>" class="w-4 h-4 <?= e($item['icon_color']) ?>"></i>
                                </div>
                                <div class="min-w-0 space-y-0.5">
                                    <div class="flex items-center gap-1.5 flex-wrap">
                                        <span class="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                                            <?= e($item['title']) ?>
                                        </span>
                                        <span class="px-1.5 py-0.2 rounded text-[9px] font-mono font-medium <?= e($item['badge_color']) ?>">
                                            <?= e($item['badge']) ?>
                                        </span>
                                    </div>
                                    <p class="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        <?= e($item['subtitle']) ?>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- Actions Bar -->
                        <div class="flex items-center justify-end gap-1.5 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
                            <?php if ($item['type'] === 'overdue' && !empty($item['todo_id'])): ?>
                                <!-- 1-click Reschedule to Today -->
                                <form action="actions.php?action=reschedule_todo_today" method="POST" data-no-reload="true">
                                    <?= csrfField() ?>
                                    <input type="hidden" name="todo_id" value="<?= e($item['todo_id']) ?>">
                                    <input type="hidden" name="redirect_to" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">
                                    <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition cursor-pointer flex items-center gap-1" title="Reschedule to today">
                                        <i data-lucide="calendar-forward" class="w-3 h-3"></i>
                                        <span>Move to today</span>
                                    </button>
                                </form>

                                <!-- 1-click Mark Complete -->
                                <form action="actions.php?action=toggle_todo" method="POST" data-no-reload="true">
                                    <?= csrfField() ?>
                                    <input type="hidden" name="id" value="<?= e($item['todo_id']) ?>">
                                    <input type="hidden" name="completed" value="1">
                                    <input type="hidden" name="redirect_to" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">
                                    <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition cursor-pointer flex items-center gap-1 shadow-2xs">
                                        <i data-lucide="check" class="w-3 h-3"></i>
                                        <span>Complete</span>
                                    </button>
                                </form>

                            <?php elseif ($item['type'] === 'due_today' && !empty($item['todo_id'])): ?>
                                <!-- 1-click Mark Complete -->
                                <form action="actions.php?action=toggle_todo" method="POST" data-no-reload="true">
                                    <?= csrfField() ?>
                                    <input type="hidden" name="id" value="<?= e($item['todo_id']) ?>">
                                    <input type="hidden" name="completed" value="1">
                                    <input type="hidden" name="redirect_to" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">
                                    <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer flex items-center gap-1 shadow-2xs">
                                        <i data-lucide="check" class="w-3 h-3"></i>
                                        <span>Complete</span>
                                    </button>
                                </form>

                            <?php elseif ($item['type'] === 'reminder' && !empty($item['reminder_id'])): ?>
                                <form action="actions.php?action=mark_reminder_read" method="POST" data-no-reload="true">
                                    <?= csrfField() ?>
                                    <input type="hidden" name="id" value="<?= e($item['reminder_id']) ?>">
                                    <input type="hidden" name="redirect_to" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">
                                    <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-600 transition cursor-pointer">
                                        Dismiss
                                    </button>
                                </form>

                            <?php elseif (!empty($item['action_url'])): ?>
                                <form action="actions.php?action=dismiss_notification" method="POST" data-no-reload="true">
                                    <?= csrfField() ?>
                                    <input type="hidden" name="id" value="<?= e($item['id']) ?>">
                                    <input type="hidden" name="redirect_to" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">
                                    <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-600 transition cursor-pointer">
                                        Dismiss
                                    </button>
                                </form>
                                <a href="<?= e($item['action_url']) ?>" onclick="return dismissNotificationAndNavigate(event, '<?= e($item['id']) ?>', '<?= e($item['action_url']) ?>');" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer shadow-xs">
                                    Open &rarr;
                                </a>
                            <?php endif; ?>
                        </div>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>

        <!-- Drawer Footer: Schedule Custom Reminder Form -->
        <div class="p-4 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-[#202023]/50 shrink-0">
            <details class="group">
                <summary class="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer list-none select-none">
                    <span class="flex items-center gap-1.5">
                        <i data-lucide="plus-circle" class="w-3.5 h-3.5 text-zinc-400"></i>
                        <span>Schedule custom reminder</span>
                    </span>
                    <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-zinc-400 group-open:rotate-180 transition-transform"></i>
                </summary>
                
                <form action="actions.php?action=create_reminder" method="POST" data-no-reload="true" class="mt-3 space-y-2.5">
                    <?= csrfField() ?>
                    <input type="hidden" name="redirect_to" value="<?= e($_SERVER['REQUEST_URI'] ?? 'index.php') ?>">

                    <div>
                        <input type="text" name="title" required placeholder="What should we remind you about?" class="w-full bg-white dark:bg-[#18181b] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-1.5 border-0 focus:outline-none">
                    </div>

                    <div class="flex items-center gap-2">
                        <input type="datetime-local" name="remind_at" required value="<?= date('Y-m-d\TH:i', strtotime('+1 hour')) ?>" class="flex-1 bg-white dark:bg-[#18181b] text-xs font-mono text-zinc-800 dark:text-zinc-100 rounded-xl px-2.5 py-1.5 border-0 focus:outline-none">
                        <button type="submit" class="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 shadow-xs cursor-pointer shrink-0">
                            Set reminder
                        </button>
                    </div>
                </form>
            </details>
        </div>
    </div>
</div>

<script>
    function openNotificationsDrawer() {
        const backdrop = document.getElementById('notifications-drawer-backdrop');
        if (backdrop) {
            backdrop.classList.remove('hidden');
            if (window.lucide) lucide.createIcons();
        }
    }

    function closeNotificationsDrawer() {
        const backdrop = document.getElementById('notifications-drawer-backdrop');
        if (backdrop) {
            backdrop.classList.add('hidden');
        }
    }

    function dismissNotificationAndNavigate(event, notifId, targetUrl) {
        if (event) event.preventDefault();
        const card = event && event.target ? event.target.closest('[data-notif-card]') : null;
        if (card) {
            card.remove();
            const remaining = document.querySelectorAll('#notifications-list [data-notif-card]').length;
            if (window.updateNotificationBadges) window.updateNotificationBadges(remaining);
        }
        try {
            const body = new URLSearchParams();
            body.set('csrf_token', window.DOTO_CSRF_TOKEN || '');
            body.set('id', notifId);
            fetch('actions.php?action=dismiss_notification', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json',
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                },
                body: body.toString(),
                credentials: 'same-origin',
                keepalive: true,
            }).catch(() => {});
        } catch (e) {}
        setTimeout(() => { window.location.href = targetUrl; }, 80);
        return false;
    }

    function escapeNotifHtml(str) {
        const div = document.createElement('div');
        div.textContent = str == null ? '' : String(str);
        return div.innerHTML;
    }

    window.updateNotificationBadges = function(count) {
        const c = Math.max(0, parseInt(count, 10) || 0);
        const drawerBadge = document.getElementById('drawer-notif-badge');
        const desktopDot = document.getElementById('desktop-bell-dot');
        const desktopCount = document.getElementById('desktop-bell-count');
        const mobileDot = document.getElementById('mobile-bell-dot');

        if (drawerBadge) {
            drawerBadge.textContent = String(c);
            drawerBadge.classList.toggle('hidden', c <= 0);
        }
        if (desktopCount) {
            desktopCount.textContent = String(c);
            desktopCount.classList.toggle('hidden', c <= 0);
        }
        if (desktopDot) {
            desktopDot.classList.toggle('hidden', c <= 0);
        }
        if (mobileDot) {
            mobileDot.classList.toggle('hidden', c <= 0);
        }
    };

    window.renderNotificationsList = function(data) {
        const listEl = document.getElementById('notifications-list');
        if (!listEl || !data) return;

        const items = Array.isArray(data.items) ? data.items : [];
        const count = typeof data.count === 'number' ? data.count : items.length;
        window.updateNotificationBadges(count);

        if (items.length === 0) {
            listEl.innerHTML = `
                <div class="py-12 text-center space-y-3">
                    <div class="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center mx-auto">
                        <i data-lucide="check-circle" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <h4 class="text-xs font-semibold text-zinc-900 dark:text-white">All caught up!</h4>
                        <p class="text-xs text-zinc-400 max-w-xs mx-auto mt-1">
                            No overdue tasks or active reminders right now. You have clear focus!
                        </p>
                    </div>
                </div>
            `;
            if (window.lucide) lucide.createIcons();
            return;
        }

        const csrf = window.DOTO_CSRF_TOKEN || '';
        const redirectVal = window.location.pathname.split('/').pop() + window.location.search || 'index.php';

        listEl.innerHTML = items.map((item) => {
            let actionsHtml = '';
            if (item.type === 'overdue' && item.todo_id) {
                actionsHtml = `
                    <form action="actions.php?action=reschedule_todo_today" method="POST" data-no-reload="true">
                        <input type="hidden" name="csrf_token" value="${escapeNotifHtml(csrf)}">
                        <input type="hidden" name="todo_id" value="${escapeNotifHtml(item.todo_id)}">
                        <input type="hidden" name="redirect_to" value="${escapeNotifHtml(redirectVal)}">
                        <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition cursor-pointer flex items-center gap-1" title="Reschedule to today">
                            <i data-lucide="calendar-forward" class="w-3 h-3"></i>
                            <span>Move to today</span>
                        </button>
                    </form>
                    <form action="actions.php?action=toggle_todo" method="POST" data-no-reload="true">
                        <input type="hidden" name="csrf_token" value="${escapeNotifHtml(csrf)}">
                        <input type="hidden" name="id" value="${escapeNotifHtml(item.todo_id)}">
                        <input type="hidden" name="completed" value="1">
                        <input type="hidden" name="redirect_to" value="${escapeNotifHtml(redirectVal)}">
                        <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition cursor-pointer flex items-center gap-1 shadow-2xs">
                            <i data-lucide="check" class="w-3 h-3"></i>
                            <span>Complete</span>
                        </button>
                    </form>
                `;
            } else if (item.type === 'due_today' && item.todo_id) {
                actionsHtml = `
                    <form action="actions.php?action=toggle_todo" method="POST" data-no-reload="true">
                        <input type="hidden" name="csrf_token" value="${escapeNotifHtml(csrf)}">
                        <input type="hidden" name="id" value="${escapeNotifHtml(item.todo_id)}">
                        <input type="hidden" name="completed" value="1">
                        <input type="hidden" name="redirect_to" value="${escapeNotifHtml(redirectVal)}">
                        <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer flex items-center gap-1 shadow-2xs">
                            <i data-lucide="check" class="w-3 h-3"></i>
                            <span>Complete</span>
                        </button>
                    </form>
                `;
            } else if (item.type === 'reminder' && item.reminder_id) {
                actionsHtml = `
                    <form action="actions.php?action=mark_reminder_read" method="POST" data-no-reload="true">
                        <input type="hidden" name="csrf_token" value="${escapeNotifHtml(csrf)}">
                        <input type="hidden" name="id" value="${escapeNotifHtml(item.reminder_id)}">
                        <input type="hidden" name="redirect_to" value="${escapeNotifHtml(redirectVal)}">
                        <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-600 transition cursor-pointer">
                            Dismiss
                        </button>
                    </form>
                `;
            } else if (item.action_url) {
                actionsHtml = `
                    <form action="actions.php?action=dismiss_notification" method="POST" data-no-reload="true">
                        <input type="hidden" name="csrf_token" value="${escapeNotifHtml(csrf)}">
                        <input type="hidden" name="id" value="${escapeNotifHtml(item.id)}">
                        <input type="hidden" name="redirect_to" value="${escapeNotifHtml(redirectVal)}">
                        <button type="submit" class="px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-600 transition cursor-pointer">
                            Dismiss
                        </button>
                    </form>
                    <a href="${escapeNotifHtml(item.action_url)}" onclick="return dismissNotificationAndNavigate(event, '${escapeNotifHtml(item.id)}', '${escapeNotifHtml(item.action_url)}');" class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition cursor-pointer shadow-xs">
                        Open &rarr;
                    </a>
                `;
            }

            const isLinkCard = (item.type === 'plan' || item.type === 'project') && Boolean(item.action_url);
            return `
                <div data-notif-card data-notif-id="${escapeNotifHtml(item.id)}" class="p-3.5 rounded-2xl bg-zinc-50/80 dark:bg-[#202023] space-y-2.5 hover:bg-zinc-100/70 dark:hover:bg-[#27272a] transition-all duration-200">
                    <div class="flex items-start justify-between gap-2 ${isLinkCard ? 'cursor-pointer' : ''}" ${isLinkCard ? `onclick="return dismissNotificationAndNavigate(event, '${escapeNotifHtml(item.id)}', '${escapeNotifHtml(item.action_url)}');"` : ''}>
                        <div class="flex items-start gap-2.5 min-w-0">
                            <div class="mt-0.5 shrink-0">
                                <i data-lucide="${escapeNotifHtml(item.icon)}" class="w-4 h-4 ${escapeNotifHtml(item.icon_color)}"></i>
                            </div>
                            <div class="min-w-0 space-y-0.5">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="text-xs font-semibold text-zinc-900 dark:text-white truncate">${escapeNotifHtml(item.title)}</span>
                                    <span class="px-1.5 py-0.2 rounded text-[9px] font-mono font-medium ${escapeNotifHtml(item.badge_color)}">${escapeNotifHtml(item.badge)}</span>
                                </div>
                                <p class="text-[11px] text-zinc-500 dark:text-zinc-400">${escapeNotifHtml(item.subtitle)}</p>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center justify-end gap-1.5 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
                        ${actionsHtml}
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) lucide.createIcons();
    };

    window.refreshNotificationsDrawer = async function() {
        try {
            const res = await fetch('actions.php?action=get_notifications', {
                credentials: 'same-origin',
                headers: { 'Accept': 'application/json' }
            });
            if (!res.ok) return;
            const json = await res.json();
            if (json && json.success && json.data) {
                window.renderNotificationsList(json.data);
            }
        } catch (e) {}
    };

    // Close on backdrop click
    document.addEventListener('DOMContentLoaded', () => {
        const backdrop = document.getElementById('notifications-drawer-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) {
                    closeNotificationsDrawer();
                }
            });
        }
        updateDesktopPermissionUI();
        initAutoReminders();
    });

    // Web Notifications Desktop Integration
    function updateDesktopPermissionUI() {
        const btn = document.getElementById('desktop-perm-btn');
        const status = document.getElementById('desktop-perm-status');
        if (!('Notification' in window)) {
            if (btn) btn.style.display = 'none';
            if (status) status.innerText = 'Desktop alerts not supported';
            return;
        }

        if (Notification.permission === 'granted') {
            if (btn) {
                btn.innerText = 'Active';
                btn.classList.remove('bg-zinc-700', 'dark:bg-zinc-200', 'text-white', 'dark:text-zinc-900');
                btn.classList.add('bg-emerald-100', 'text-emerald-700', 'dark:bg-emerald-950/60', 'dark:text-emerald-300');
                btn.disabled = true;
            }
            if (status) status.innerText = 'Desktop alerts enabled';
        } else if (Notification.permission === 'denied') {
            if (btn) {
                btn.innerText = 'Blocked in browser';
                btn.disabled = true;
            }
            if (status) status.innerText = 'Alerts blocked';
        }
    }

    function requestDesktopNotificationPermission() {
        if (!('Notification' in window)) {
            alert('This browser does not support desktop notifications.');
            return;
        }

        Notification.requestPermission().then((permission) => {
            updateDesktopPermissionUI();
            if (permission === 'granted') {
                if (window.showToast) {
                    showToast('Desktop notifications enabled!', 'success');
                }
                new Notification('DOTO Continuity OS', {
                    body: 'Reminders and task alerts are now active on your desktop.',
                });
            }
        });
    }

    // Auto-check on session load and periodically notify user if tasks are pending
    function initAutoReminders() {
        const overdueCount = <?= (int)($notificationsData['overdue_count'] ?? 0) ?>;
        const todayCount = <?= (int)($notificationsData['today_count'] ?? 0) ?>;

        // Show session toast once on first page view of the session if tasks need attention
        if ((overdueCount > 0 || todayCount > 0) && !sessionStorage.getItem('doto_alert_shown')) {
            sessionStorage.setItem('doto_alert_shown', '1');
            let msg = '';
            if (overdueCount > 0) {
                msg = `🔔 Attention: ${overdueCount} overdue task${overdueCount > 1 ? 's' : ''} require action.`;
            } else if (todayCount > 0) {
                msg = `🔔 Reminder: You have ${todayCount} task${todayCount > 1 ? 's' : ''} scheduled for today.`;
            }
            if (msg && window.showToast) {
                setTimeout(() => showToast(msg, overdueCount > 0 ? 'warning' : 'info', 5000), 800);
            }

            // Also fire desktop notification if permission granted
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('DOTO Tasks Reminder', {
                    body: msg.replace('🔔 ', ''),
                });
            }
        }
    }
</script>
