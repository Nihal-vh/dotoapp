(function () {
    'use strict';

    const DB_NAME = 'doto_offline_db';
    const DB_VERSION = 1;
    let dbPromise = null;
    let deferredInstallPrompt = null;
    let isSyncing = false;

    // -------------------------------------------------------------------------
    // 1. IndexedDB Wrapper
    // -------------------------------------------------------------------------
    function openDB() {
        if (dbPromise) return dbPromise;
        dbPromise = new Promise((resolve, reject) => {
            if (!('indexedDB' in window)) {
                reject(new Error('IndexedDB unsupported'));
                return;
            }
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('outbox')) {
                    db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true });
                }
                if (!db.objectStoreNames.contains('patches')) {
                    db.createObjectStore('patches', { keyPath: 'id', autoIncrement: true });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        return dbPromise;
    }

    async function dbGetAll(storeName) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readonly');
            const req = tx.objectStore(storeName).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });
    }

    async function dbAdd(storeName, value) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const req = tx.objectStore(storeName).add(value);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function dbDelete(storeName, key) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const req = tx.objectStore(storeName).delete(key);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async function dbClear(storeName) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            const req = tx.objectStore(storeName).clear();
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    // -------------------------------------------------------------------------
    // 2. Service Worker Registration & Pre-warming
    // -------------------------------------------------------------------------
    function registerSW() {
        if (!('serviceWorker' in navigator)) return;
        navigator.serviceWorker.register('./sw.js', { scope: './' })
            .then(() => navigator.serviceWorker.ready)
            .then((readyReg) => {
                if (!readyReg.active || !navigator.onLine) return;
                const p = window.location.pathname;
                if (p.endsWith('/login.php') || p.endsWith('/register.php') || p.endsWith('/install.php')) {
                    return;
                }
                const now = Date.now();
                let last = 0;
                try {
                    last = parseInt(localStorage.getItem('doto_last_prewarm') || '0', 10) || 0;
                } catch (e) {}
                if (now - last < 5 * 60 * 1000) {
                    return;
                }
                try {
                    localStorage.setItem('doto_last_prewarm', String(now));
                } catch (e) {}
                readyReg.active.postMessage({ type: 'PREWARM_PAGES' });
            })
            .catch(() => {});
    }

    // -------------------------------------------------------------------------
    // 3. Connectivity & Queue Status UI
    // -------------------------------------------------------------------------
    async function updateStatusUI() {
        let pendingCount = 0;
        try {
            const items = await dbGetAll('outbox');
            pendingCount = items.length;
        } catch (e) {}

        const online = navigator.onLine;
        const pill = document.getElementById('pwa-status-pill');
        const desktopDot = document.getElementById('desktop-offline-dot');
        const desktopLabel = document.getElementById('desktop-offline-label');
        const moreText = document.getElementById('more-offline-text');

        if (pill) {
            if (!online) {
                pill.classList.remove('hidden');
                pill.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300';
                pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span><span>Offline${pendingCount > 0 ? ' · ' + pendingCount : ''}</span>`;
            } else if (isSyncing || pendingCount > 0) {
                pill.classList.remove('hidden');
                pill.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300';
                pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span><span>Syncing (${pendingCount})</span>`;
            } else {
                pill.classList.add('hidden');
            }
        }

        if (desktopDot && desktopLabel) {
            if (!online) {
                desktopDot.className = 'w-2 h-2 rounded-full bg-amber-500 animate-pulse';
                desktopLabel.textContent = pendingCount > 0 ? `Offline (${pendingCount} queued)` : 'Offline mode';
            } else if (pendingCount > 0) {
                desktopDot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-ping';
                desktopLabel.textContent = `Syncing ${pendingCount}...`;
            } else {
                desktopDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
                desktopLabel.textContent = 'Synced · Ready offline';
            }
        }

        if (moreText) {
            if (!online) {
                moreText.textContent = pendingCount > 0 ? `Offline · ${pendingCount} change(s) queued` : 'Offline · Cached pages ready';
            } else {
                moreText.textContent = pendingCount > 0 ? `Syncing ${pendingCount} item(s)...` : 'Online · All changes synced';
            }
        }
    }

    // -------------------------------------------------------------------------
    // 4. Optimistic UI Patching for Offline Mode
    // -------------------------------------------------------------------------
    function parseActionName(actionUrl) {
        try {
            const u = new URL(actionUrl, window.location.href);
            return u.searchParams.get('action') || '';
        } catch (e) {
            return '';
        }
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function applyPatchToDOM(patch) {
        const { action, data } = patch;

        if (action === 'toggle_todo' && data.id) {
            const inputs = document.querySelectorAll(`form[action*="toggle_todo"] input[name="id"][value="${CSS.escape(data.id)}"]`);
            inputs.forEach((inp) => {
                const form = inp.closest('form');
                if (!form || form.closest('#notifications-drawer')) return;
                const row = form.closest('.group, div.py-2, div.p-3\\.5');
                const btn = form.querySelector('button[type="submit"]');
                const compInput = form.querySelector('input[name="completed"]');
                const nextCompleted = data.completed === '1' || data.completed === 1;

                if (compInput) compInput.value = nextCompleted ? '0' : '1';
                if (btn) {
                    if (nextCompleted) {
                        btn.className = btn.className.replace(/border[^\s]*/g, '') + ' bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900';
                        btn.innerHTML = '<i data-lucide="check" class="w-3 h-3 stroke-[3]"></i>';
                    } else {
                        btn.className = 'w-4 h-4 rounded-md border border-zinc-300 dark:border-zinc-600 hover:border-zinc-500 flex items-center justify-center transition cursor-pointer active:scale-90';
                        btn.innerHTML = '';
                    }
                }
                if (row) {
                    const textEl = row.querySelector('.text-xs');
                    if (textEl) {
                        textEl.classList.toggle('line-through', nextCompleted);
                        textEl.classList.toggle('text-zinc-400', nextCompleted);
                    }
                }
            });
            if (window.lucide) lucide.createIcons();
        }

        if (action === 'delete_todo' && data.id) {
            const inputs = document.querySelectorAll(`form[action*="delete_todo"] input[name="id"][value="${CSS.escape(data.id)}"]`);
            inputs.forEach((inp) => {
                const row = inp.closest('.group');
                if (row) row.remove();
            });
        }

        if (action === 'create_todo' && data.title) {
            // Find task list on todos.php or index.php
            const listContainers = document.querySelectorAll('.divide-y.divide-zinc-100\\/60, .space-y-1');
            for (const container of listContainers) {
                if (container.closest('nav') || container.closest('aside')) continue;
                const item = document.createElement('div');
                item.className = 'flex items-center justify-between py-2.5 px-3 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 text-xs';
                item.innerHTML = `
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-3.5 h-3.5 rounded-full border border-dashed border-amber-500 shrink-0"></span>
                        <span class="font-medium text-zinc-800 dark:text-zinc-200 truncate">${escapeHtml(data.title)}</span>
                    </div>
                    <span class="text-[10px] font-mono text-amber-600 dark:text-amber-400 shrink-0 ml-2">Pending sync</span>
                `;
                container.prepend(item);
                break;
            }
        }

        if (action === 'update_reading' && data.id && data.current_page !== undefined) {
            const cur = parseInt(data.current_page, 10) || 0;
            const tot = parseInt(data.total_pages, 10) || 0;
            const pct = tot > 0 ? Math.min(100, Math.round((cur / tot) * 100)) : 0;

            const triggers = document.querySelectorAll(`[onclick*="openBookInfoModal"]`);
            triggers.forEach((el) => {
                const attr = el.getAttribute('onclick') || '';
                if (attr.includes(data.id)) {
                    // Patch percentage label if in footer
                    const span = el.querySelector('span.font-medium');
                    if (span) span.textContent = pct + '%';
                }
            });
        }
    }

    async function reapplyPatches() {
        try {
            const patches = await dbGetAll('patches');
            for (const p of patches) {
                applyPatchToDOM(p);
            }
        } catch (e) {}
        if (action === 'notif_remove' && data.notifId) {
            const card = document.querySelector(`#notifications-drawer [data-notif-card][data-notif-id="${CSS.escape(data.notifId)}"]`);
            if (card) {
                card.remove();
                const remaining = document.querySelectorAll('#notifications-list [data-notif-card]').length;
                if (window.updateNotificationBadges) window.updateNotificationBadges(remaining);
                if (remaining === 0 && window.renderNotificationsList) {
                    window.renderNotificationsList({ count: 0, items: [] });
                }
            }
        }
    }

    function removeNotificationCardSmooth(card) {
        if (!card) return;
        card.style.opacity = '0';
        card.style.transform = 'scale(0.97)';
        setTimeout(() => {
            card.remove();
            const remaining = document.querySelectorAll('#notifications-list [data-notif-card]').length;
            if (window.updateNotificationBadges) window.updateNotificationBadges(remaining);
            if (remaining === 0 && window.renderNotificationsList) {
                window.renderNotificationsList({ count: 0, items: [] });
            }
        }, 160);
    }

    async function queueOfflineAction(actionUrl, formObj, sourceForm = null) {
        const actionName = parseActionName(actionUrl);
        await dbAdd('outbox', {
            url: actionUrl,
            action: actionName,
            fields: formObj,
            createdAt: Date.now()
        });

        const patch = { action: actionName, data: formObj, createdAt: Date.now() };
        await dbAdd('patches', patch);
        applyPatchToDOM(patch);

        // If triggered inside the Reminders drawer, update the drawer in-place cleanly
        if (sourceForm && sourceForm.closest('#notifications-drawer')) {
            const card = sourceForm.closest('[data-notif-card]');
            if (card) {
                const notifId = card.getAttribute('data-notif-id');
                if (notifId) {
                    await dbAdd('patches', { action: 'notif_remove', data: { notifId }, createdAt: Date.now() });
                }
                removeNotificationCardSmooth(card);
            } else if (actionName === 'create_reminder') {
                sourceForm.reset();
            }
        } else {
            // Close any open modals/drawers for snappy feedback
            ['quick-todo-modal', 'log-session-modal', 'book-info-modal', 'new-reading-modal', 'edit-reading-modal'].forEach((id) => {
                const m = document.getElementById(id);
                if (m && !m.classList.contains('hidden')) m.classList.add('hidden');
            });
        }

        await updateStatusUI();
        if (window.showToast) {
            window.showToast('Saved offline · will sync automatically when online', 'warning', 3600);
        }
    }

    // -------------------------------------------------------------------------
    // 5. Intercept Form Submissions for Offline Support & Smooth Mobile UX
    // -------------------------------------------------------------------------
    function attachFormInterceptor() {
        document.addEventListener('submit', async (e) => {
            const form = e.target;
            if (!(form instanceof HTMLFormElement)) return;

            const actionAttr = form.getAttribute('action') || '';
            if (!actionAttr.includes('actions.php')) return;

            const actionName = parseActionName(actionAttr);
            if (actionName === 'login' || actionName === 'register' || actionName === 'logout') {
                return;
            }

            // Skip if uploading a binary file
            const fileInput = form.querySelector('input[type="file"]');
            if (fileInput && fileInput.files && fileInput.files.length > 0) {
                return;
            }

            e.preventDefault();

            const isNoReload = form.hasAttribute('data-no-reload') || Boolean(form.closest('#notifications-drawer'));
            const formData = new FormData(form);
            const params = new URLSearchParams();
            const plainObj = {};
            for (const [k, v] of formData.entries()) {
                params.append(k, String(v));
                plainObj[k] = String(v);
            }

            if (!navigator.onLine) {
                await queueOfflineAction(actionAttr, plainObj, form);
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 5000);
                const res = await fetch(actionAttr, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                    },
                    body: params.toString(),
                    credentials: 'same-origin',
                    signal: controller.signal,
                });
                clearTimeout(timer);

                const contentType = res.headers.get('content-type') || '';
                if (!contentType.includes('application/json')) {
                    if (!isNoReload) {
                        window.location.reload();
                    }
                    return;
                }

                const json = await res.json();
                if (json.success) {
                    if (isNoReload) {
                        if (json.message && window.showToast) {
                            window.showToast(json.message, 'success');
                        }
                        if (form.closest('#notifications-drawer')) {
                            const card = form.closest('[data-notif-card]');
                            if (card) removeNotificationCardSmooth(card);
                            if (actionName === 'toggle_todo') {
                                applyPatchToDOM({ action: 'toggle_todo', data: plainObj });
                            }
                            if (actionName === 'create_reminder') {
                                const titleInput = form.querySelector('input[name="title"]');
                                if (titleInput) titleInput.value = '';
                                const details = form.closest('details');
                                if (details) details.open = false;
                            }
                            if (window.refreshNotificationsDrawer) {
                                window.refreshNotificationsDrawer();
                            }
                        }
                        return;
                    }

                    if (json.message) {
                        sessionStorage.setItem('doto_pending_toast', JSON.stringify({
                            type: 'success',
                            message: json.message
                        }));
                    }
                    const targetUrl = json.redirect || window.location.href;
                    window.location.href = targetUrl;
                } else {
                    if (window.showToast) {
                        window.showToast(json.message || 'Action failed', 'error');
                    }
                }
            } catch (err) {
                // Network failure (offline / Lie-Fi) -> save to offline outbox!
                await queueOfflineAction(actionAttr, plainObj, form);
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // -------------------------------------------------------------------------
    // 6. Auto-Sync Outbox When Reconnected
    // -------------------------------------------------------------------------
    async function syncOutbox() {
        if (isSyncing || !navigator.onLine) return;
        let items = [];
        try {
            items = await dbGetAll('outbox');
        } catch (e) {
            return;
        }
        if (items.length === 0) {
            await updateStatusUI();
            return;
        }

        isSyncing = true;
        await updateStatusUI();

        try {
            // Fetch fresh CSRF token first
            let csrf = window.DOTO_CSRF_TOKEN || '';
            try {
                const tokenRes = await fetch('actions.php?action=csrf_token', { credentials: 'same-origin' });
                if (tokenRes.ok) {
                    const tokenJson = await tokenRes.json();
                    if (tokenJson.csrf_token) {
                        csrf = tokenJson.csrf_token;
                        window.DOTO_CSRF_TOKEN = csrf;
                    }
                }
            } catch (e) {}

            let syncedCount = 0;
            for (const item of items) {
                const params = new URLSearchParams();
                for (const [k, v] of Object.entries(item.fields || {})) {
                    params.append(k, k === 'csrf_token' ? csrf : String(v));
                }
                if (!params.has('csrf_token') && csrf) {
                    params.set('csrf_token', csrf);
                }

                const res = await fetch(item.url, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'application/json',
                        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                    },
                    body: params.toString(),
                    credentials: 'same-origin',
                });

                if (res.ok) {
                    await dbDelete('outbox', item.id);
                    syncedCount++;
                }
            }

            const remaining = await dbGetAll('outbox');
            if (remaining.length === 0) {
                await dbClear('patches');
            }

            if (syncedCount > 0) {
                sessionStorage.setItem('doto_pending_toast', JSON.stringify({
                    type: 'success',
                    message: `Synced ${syncedCount} offline change${syncedCount > 1 ? 's' : ''}`
                }));
                window.location.reload();
            }
        } catch (e) {
            // Will retry automatically next online event
        } finally {
            isSyncing = false;
            await updateStatusUI();
        }
    }

    // -------------------------------------------------------------------------
    // 7. PWA Install Prompt Handler
    // -------------------------------------------------------------------------
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        document.querySelectorAll('.pwa-install-btn').forEach((btn) => {
            btn.classList.remove('hidden');
        });
    });

    window.installDotoApp = async function () {
        if (!deferredInstallPrompt) {
            if (window.showToast) {
                window.showToast('Use your browser menu → "Add to Home Screen" to install DOTO.', 'info', 4200);
            }
            return;
        }
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
            if (window.showToast) window.showToast('DOTO installed as an app!', 'success');
            document.querySelectorAll('.pwa-install-btn').forEach((btn) => btn.classList.add('hidden'));
        }
        deferredInstallPrompt = null;
    };

    // -------------------------------------------------------------------------
    // 8. Initialize on Load
    // -------------------------------------------------------------------------
    document.addEventListener('DOMContentLoaded', async () => {
        registerSW();
        attachFormInterceptor();

        // Display any pending toast saved across reload
        const pendingToastRaw = sessionStorage.getItem('doto_pending_toast');
        if (pendingToastRaw) {
            sessionStorage.removeItem('doto_pending_toast');
            try {
                const t = JSON.parse(pendingToastRaw);
                if (t && t.message && window.showToast) {
                    setTimeout(() => window.showToast(t.message, t.type || 'success'), 100);
                }
            } catch (e) {}
        }

        await reapplyPatches();
        await updateStatusUI();

        if (navigator.onLine) {
            syncOutbox();
        }
    });

    window.addEventListener('online', () => {
        updateStatusUI();
        syncOutbox();
    });

    window.addEventListener('offline', () => {
        updateStatusUI();
        if (window.showToast) {
            window.showToast('You are offline · changes will save locally and sync later', 'warning', 3500);
        }
    });

    window.DotoOffline = {
        syncOutbox,
        updateStatusUI
    };
})();
