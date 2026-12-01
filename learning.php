<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';

$user = requireAuth();
$userId = $user['id'];
$db = Database::getInstance();

$activeNav = 'learning';
$pageTitle = 'Learning Roadmaps';

// Fetch all learning roadmaps with topic counts
$stmt = $db->prepare('
    SELECT l.*,
           (SELECT COUNT(*) FROM learning_topics t WHERE t.learning_id = l.id) as total_topics,
           (SELECT COUNT(*) FROM learning_topics t WHERE t.learning_id = l.id AND t.completed = 1) as completed_topics,
           (SELECT t.title FROM learning_topics t WHERE t.learning_id = l.id AND t.completed = 0 ORDER BY t.order_index ASC LIMIT 1) as current_topic_title
    FROM learning_items l
    WHERE l.user_id = ?
    ORDER BY CASE WHEN l.status = "in_progress" THEN 0 ELSE 1 END, l.updated_at DESC
');
$stmt->execute([$userId]);
$roadmaps = $stmt->fetchAll();

require_once __DIR__ . '/includes/layout-start.php';
?>

<div class="w-full space-y-5 min-w-0">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
        <div>
            <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Learning Roadmaps
            </h1>
            <p class="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                Structured skill tracks with timestamp bookmarks and modular study topics.
            </p>
        </div>
        <button type="button" onclick="openCreateRoadmapModal()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition shadow-xs cursor-pointer">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>New roadmap</span>
        </button>
    </div>

    <!-- Roadmaps List Grid (Borderless Cards) -->
    <?php if (empty($roadmaps)): ?>
        <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-10 text-center space-y-3">
            <div class="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
                <i data-lucide="graduation-cap" class="w-4 h-4"></i>
            </div>
            <h3 class="text-xs font-semibold text-zinc-900 dark:text-white">No learning roadmaps yet</h3>
            <p class="text-xs text-zinc-400 max-w-sm mx-auto">
                Create a roadmap for a programming language, framework, or technical subject.
            </p>
            <button type="button" onclick="openCreateRoadmapModal()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 cursor-pointer">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>Create roadmap</span>
            </button>
        </div>
    <?php else: ?>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 w-full">
            <?php foreach ($roadmaps as $item): ?>
                <?php 
                    $tot = (int)$item['total_topics'];
                    $comp = (int)$item['completed_topics'];
                    $pct = ($tot > 0) ? (int)round(($comp / $tot) * 100) : 0;
                ?>
                <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 flex flex-col justify-between hover:shadow-md transition-all group">
                    <div class="space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full <?= $item['status'] === 'in_progress' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500' ?>">
                                <?= str_replace('_', ' ', e($item['status'])) ?>
                            </span>
                            <?php if (!empty($item['category'])): ?>
                                <span class="text-[10px] text-zinc-400"><?= e($item['category']) ?></span>
                            <?php endif; ?>
                        </div>

                        <div>
                            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white group-hover:underline">
                                <a href="learning-detail.php?id=<?= urlencode($item['id']) ?>">
                                    <?= e($item['title']) ?>
                                </a>
                            </h3>
                            <?php if (!empty($item['description'])): ?>
                                <p class="text-xs text-zinc-400 mt-1 line-clamp-2">
                                    <?= e($item['description']) ?>
                                </p>
                            <?php endif; ?>
                        </div>

                        <?php if (!empty($item['current_topic_title'])): ?>
                            <div class="p-2.5 rounded-xl bg-zinc-50 dark:bg-[#202023] space-y-0.5">
                                <div class="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                    Active topic
                                </div>
                                <div class="text-xs font-normal text-zinc-800 dark:text-zinc-200 truncate">
                                    <?= e($item['current_topic_title']) ?>
                                </div>
                            </div>
                        <?php endif; ?>

                        <!-- Progress Bar (Monospace) -->
                        <div class="space-y-1 pt-1">
                            <div class="flex justify-between text-[11px] font-mono text-zinc-400">
                                <span><?= $comp ?> / <?= $tot ?> topics</span>
                                <span class="font-semibold text-zinc-700 dark:text-zinc-300"><?= $pct ?>%</span>
                            </div>
                            <div class="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                <div class="bg-zinc-700 dark:bg-zinc-200 h-1.5 rounded-full transition-all" style="width: <?= $pct ?>%"></div>
                            </div>
                        </div>
                    </div>

                    <div class="pt-3 mt-3 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
                        <a href="learning-detail.php?id=<?= urlencode($item['id']) ?>" class="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1 transition">
                            <span>Open</span>
                            <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                        </a>
                        <span class="text-[10px] font-mono text-zinc-400"><?= formatRelativeTime($item['updated_at']) ?></span>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>

<!-- Create Roadmap Modal (Borderless Dialog) -->
<div id="create-roadmap-modal" class="hidden fixed inset-0 z-50 overflow-y-auto bg-zinc-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if (event.target === this) closeCreateRoadmapModal()">
    <div class="relative w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#18181b] shadow-2xl p-5 sm:p-6 pb-8 sm:pb-6 safe-bottom space-y-4 mobile-sheet max-h-[92vh] overflow-y-auto">
        <div class="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto sm:hidden"></div>
        <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Create learning roadmap</h3>
            <button type="button" onclick="closeCreateRoadmapModal()" class="w-6 h-6 rounded-lg text-zinc-400 hover:text-zinc-600 flex items-center justify-center cursor-pointer">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        </div>

        <form action="actions.php?action=create_learning" method="POST" class="space-y-3.5">
            <?= csrfField() ?>
            <input type="hidden" name="redirect_to" value="learning.php">

            <div>
                <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Roadmap title</label>
                <input type="text" name="title" required placeholder="e.g. Distributed Systems in Go" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none">
            </div>

            <div>
                <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Category / domain</label>
                <input type="text" name="category" placeholder="e.g. Backend Architecture, DevOps" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none">
            </div>

            <div>
                <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Description / goal</label>
                <textarea name="description" rows="2" placeholder="What competencies will this cover?" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none"></textarea>
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
                <button type="button" onclick="closeCreateRoadmapModal()" class="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 cursor-pointer">Cancel</button>
                <button type="submit" class="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 shadow-xs cursor-pointer">Create roadmap</button>
            </div>
        </form>
    </div>
</div>
        </form>
    </div>
</div>

<script>
    function openCreateRoadmapModal() {
        document.getElementById('create-roadmap-modal').classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    }
    function closeCreateRoadmapModal() {
        document.getElementById('create-roadmap-modal').classList.add('hidden');
    }
</script>

<?php require_once __DIR__ . '/includes/layout-end.php'; ?>
