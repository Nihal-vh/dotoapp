<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';

$user = requireAuth();
$userId = $user['id'];
$db = Database::getInstance();

$learningId = $_GET['id'] ?? '';
if (empty($learningId)) {
    redirect('learning.php');
}

// Fetch roadmap
$stmt = $db->prepare('SELECT * FROM learning_items WHERE id = ? AND user_id = ?');
$stmt->execute([$learningId, $userId]);
$roadmap = $stmt->fetch();
if (!$roadmap) {
    setFlash('error', 'Learning roadmap not found.');
    redirect('learning.php');
}

$pageTitle = $roadmap['title'];
$activeNav = 'learning';

// Fetch topics and their resources
$tStmt = $db->prepare('SELECT * FROM learning_topics WHERE learning_id = ? ORDER BY order_index ASC, created_at ASC');
$tStmt->execute([$learningId]);
$topics = $tStmt->fetchAll();

$topicResources = [];
$totalResources = 0;
$completedResources = 0;

foreach ($topics as $t) {
    $rStmt = $db->prepare('SELECT * FROM learning_resources WHERE topic_id = ? ORDER BY order_index ASC, created_at ASC');
    $rStmt->execute([$t['id']]);
    $resources = $rStmt->fetchAll();
    $topicResources[$t['id']] = $resources;

    foreach ($resources as $r) {
        $totalResources++;
        if ($r['completed']) $completedResources++;
    }
}

$completionRate = ($totalResources > 0) ? (int)round(($completedResources / $totalResources) * 100) : 0;

require_once __DIR__ . '/includes/layout-start.php';
?>

<div class="w-full space-y-5 min-w-0">
    <!-- Breadcrumb & Top Bar -->
    <div class="flex items-center justify-between">
        <a href="learning.php" class="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Roadmaps</span>
        </a>
        <button type="button" onclick="openAddTopicModal()" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 hover:bg-zinc-600 dark:hover:bg-zinc-300 transition shadow-xs cursor-pointer">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Add topic</span>
        </button>
    </div>

    <!-- Header Card (Borderless Card) -->
    <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 sm:p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div class="space-y-1.5">
                <div class="flex items-center gap-2">
                    <span class="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        <?= e($roadmap['category'] ?? 'Roadmap') ?>
                    </span>
                    <span class="text-xs text-zinc-300 dark:text-zinc-600">&middot;</span>
                    <span class="text-xs text-zinc-400"><?= str_replace('_', ' ', e($roadmap['status'])) ?></span>
                </div>
                <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    <?= e($roadmap['title']) ?>
                </h1>
                <?php if (!empty($roadmap['description'])): ?>
                    <p class="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                        <?= e($roadmap['description']) ?>
                    </p>
                <?php endif; ?>
            </div>

            <!-- Monospace Progress metric (Borderless Inset) -->
            <div class="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#202023] min-w-[140px] space-y-1.5">
                <div class="text-[10px] text-zinc-400">Resources done</div>
                <div class="text-base font-semibold font-mono text-zinc-900 dark:text-white"><?= $completedResources ?> / <?= $totalResources ?></div>
                <div class="w-full bg-zinc-200 dark:bg-zinc-700 h-1.5 rounded-full overflow-hidden">
                    <div class="bg-zinc-700 dark:bg-zinc-200 h-1.5 rounded-full" style="width: <?= $completionRate ?>%"></div>
                </div>
            </div>
        </div>
    </div>

    <!-- Topics Timeline List -->
    <div class="space-y-4">
        <?php if (empty($topics)): ?>
            <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-8 text-center space-y-3">
                <div class="text-xs text-zinc-400">
                    No modules or topics defined yet. Add the first core concept or study module.
                </div>
                <button type="button" onclick="openAddTopicModal()" class="px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 cursor-pointer">
                    Add topic
                </button>
            </div>
        <?php else: ?>
            <div class="space-y-4">
                <?php foreach ($topics as $index => $topic): ?>
                    <div class="rounded-2xl bg-white dark:bg-[#18181b] shadow-card p-5 space-y-3">
                        <!-- Topic Header -->
                        <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-2.5">
                            <div class="flex items-center gap-2.5">
                                <form action="actions.php?action=toggle_topic" method="POST">
                                    <?= csrfField() ?>
                                    <input type="hidden" name="id" value="<?= e($topic['id']) ?>">
                                    <input type="hidden" name="completed" value="<?= $topic['completed'] ? '0' : '1' ?>">
                                    <input type="hidden" name="redirect_to" value="learning-detail.php?id=<?= urlencode($learningId) ?>">
                                    <button type="submit" class="w-4 h-4 rounded-md flex items-center justify-center transition cursor-pointer active:scale-90 <?= $topic['completed'] ? 'bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900' : 'border border-zinc-300 dark:border-zinc-600 hover:border-zinc-500' ?>">
                                        <?php if ($topic['completed']): ?>
                                            <i data-lucide="check" class="w-2.5 h-2.5"></i>
                                        <?php endif; ?>
                                    </button>
                                </form>
                                <div>
                                    <h3 class="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white <?= $topic['completed'] ? 'line-through text-zinc-400 dark:text-zinc-500' : '' ?>">
                                        <?= e($topic['title']) ?>
                                    </h3>
                                    <?php if (!empty($topic['description'])): ?>
                                        <p class="text-xs text-zinc-400"><?= e($topic['description']) ?></p>
                                    <?php endif; ?>
                                </div>
                            </div>

                            <button type="button" onclick="openAddResourceModal('<?= e($topic['id']) ?>')" class="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer">
                                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                                <span>Add resource</span>
                            </button>
                        </div>

                        <!-- Resources List under Topic (Borderless Insets) -->
                        <?php $resources = $topicResources[$topic['id']] ?? []; ?>
                        <?php if (empty($resources)): ?>
                            <div class="text-xs text-zinc-400 py-1">
                                No resources attached yet.
                            </div>
                        <?php else: ?>
                            <div class="space-y-2">
                                <?php foreach ($resources as $res): ?>
                                    <div class="p-3 rounded-xl bg-zinc-50 dark:bg-[#202023] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                        <div class="flex items-center gap-2.5 min-w-0 flex-1">
                                            <form action="actions.php?action=update_resource_progress" method="POST">
                                                <?= csrfField() ?>
                                                <input type="hidden" name="id" value="<?= e($res['id']) ?>">
                                                <input type="hidden" name="completed" value="<?= $res['completed'] ? '0' : '1' ?>">
                                                <input type="hidden" name="last_timestamp_seconds" value="<?= $res['last_timestamp_seconds'] ?>">
                                                <input type="hidden" name="redirect_to" value="learning-detail.php?id=<?= urlencode($learningId) ?>">
                                                <button type="submit" class="w-4 h-4 rounded-md flex items-center justify-center transition cursor-pointer active:scale-90 <?= $res['completed'] ? 'bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900' : 'border border-zinc-300 dark:border-zinc-600 hover:border-zinc-500' ?>">
                                                    <?php if ($res['completed']): ?>
                                                        <i data-lucide="check" class="w-2.5 h-2.5"></i>
                                                    <?php endif; ?>
                                                </button>
                                            </form>

                                            <div class="min-w-0 flex-1">
                                                <div class="flex items-center gap-1.5">
                                                    <span class="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate <?= $res['completed'] ? 'line-through text-zinc-400' : '' ?>">
                                                        <?= e($res['title']) ?>
                                                    </span>
                                                    <?php if (!empty($res['url'])): ?>
                                                        <a href="<?= e($res['url']) ?>" target="_blank" rel="noopener noreferrer" class="text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200">
                                                            <i data-lucide="external-link" class="w-3 h-3"></i>
                                                        </a>
                                                    <?php endif; ?>
                                                </div>
                                                <span class="text-[9px] font-mono text-zinc-400"><?= e($res['type']) ?></span>
                                            </div>
                                        </div>

                                        <!-- Timestamp Bookmark Updater (Borderless Input) -->
                                        <form action="actions.php?action=update_resource_progress" method="POST" class="flex items-center gap-1.5 self-end sm:self-center">
                                            <?= csrfField() ?>
                                            <input type="hidden" name="id" value="<?= e($res['id']) ?>">
                                            <input type="hidden" name="completed" value="<?= $res['completed'] ? '1' : '0' ?>">
                                            <input type="hidden" name="redirect_to" value="learning-detail.php?id=<?= urlencode($learningId) ?>">

                                            <div class="flex items-center gap-1 text-xs text-zinc-500 bg-white dark:bg-[#18181b] px-2 py-1 rounded-lg">
                                                <i data-lucide="clock" class="w-3.5 h-3.5 text-zinc-400"></i>
                                                <input type="number" name="last_timestamp_seconds" value="<?= $res['last_timestamp_seconds'] ?>" placeholder="Sec" class="w-12 bg-transparent text-right font-mono text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none border-0">
                                                <span class="font-mono text-[10px] text-zinc-400">s</span>
                                            </div>
                                            <button type="submit" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 text-zinc-700 dark:text-zinc-300 cursor-pointer">
                                                Save
                                            </button>
                                        </form>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </div>
</div>

<!-- Add Topic Modal (Borderless Dialog) -->
<div id="add-topic-modal" class="hidden fixed inset-0 z-50 overflow-y-auto bg-zinc-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if (event.target === this) closeAddTopicModal()">
    <div class="relative w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#18181b] shadow-2xl p-5 sm:p-6 pb-8 sm:pb-6 safe-bottom space-y-4 mobile-sheet max-h-[92vh] overflow-y-auto">
        <div class="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto sm:hidden"></div>
        <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Add topic module</h3>
            <button type="button" onclick="closeAddTopicModal()" class="w-6 h-6 rounded-lg text-zinc-400 hover:text-zinc-600 flex items-center justify-center cursor-pointer">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        </div>

        <form action="actions.php?action=create_topic" method="POST" class="space-y-3.5">
            <?= csrfField() ?>
            <input type="hidden" name="learning_id" value="<?= e($learningId) ?>">
            <input type="hidden" name="redirect_to" value="learning-detail.php?id=<?= urlencode($learningId) ?>">

            <div>
                <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Topic title</label>
                <input type="text" name="title" required placeholder="e.g. Raft Consensus Algorithm" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none">
            </div>

            <div>
                <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Notes (optional)</label>
                <textarea name="description" rows="2" placeholder="Concepts to master..." class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none"></textarea>
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
                <button type="button" onclick="closeAddTopicModal()" class="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 cursor-pointer">Cancel</button>
                <button type="submit" class="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 shadow-xs cursor-pointer">Add topic</button>
            </div>
        </form>
    </div>
</div>

<!-- Add Resource Modal (Borderless Dialog) -->
<div id="add-resource-modal" class="hidden fixed inset-0 z-50 overflow-y-auto bg-zinc-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" onclick="if (event.target === this) closeAddResourceModal()">
    <div class="relative w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#18181b] shadow-2xl p-5 sm:p-6 pb-8 sm:pb-6 safe-bottom space-y-4 mobile-sheet max-h-[92vh] overflow-y-auto">
        <div class="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto sm:hidden"></div>
        <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Add resource to topic</h3>
            <button type="button" onclick="closeAddResourceModal()" class="w-6 h-6 rounded-lg text-zinc-400 hover:text-zinc-600 flex items-center justify-center cursor-pointer">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
        </div>

        <form action="actions.php?action=create_resource" method="POST" class="space-y-3.5">
            <?= csrfField() ?>
            <input type="hidden" name="topic_id" id="resource-topic-id" value="">
            <input type="hidden" name="redirect_to" value="learning-detail.php?id=<?= urlencode($learningId) ?>">

            <div>
                <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Resource title</label>
                <input type="text" name="title" required placeholder="e.g. MIT 6.824 Lecture 3" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none">
            </div>

            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Type</label>
                    <select name="type" class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none">
                        <option value="video">Video</option>
                        <option value="article">Article</option>
                        <option value="course">Course</option>
                        <option value="documentation">Documentation</option>
                        <option value="book">Book Chapter</option>
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">URL (optional)</label>
                    <input type="url" name="url" placeholder="https://..." class="w-full bg-zinc-100/70 dark:bg-[#202023] text-xs text-zinc-800 dark:text-zinc-100 rounded-xl px-3 py-2 border-0 focus:outline-none">
                </div>
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
                <button type="button" onclick="closeAddResourceModal()" class="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 cursor-pointer">Cancel</button>
                <button type="submit" class="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-700 dark:bg-zinc-200 text-white dark:text-zinc-900 shadow-xs cursor-pointer">Add resource</button>
            </div>
        </form>
    </div>
</div>

<script>
    function openAddTopicModal() {
        document.getElementById('add-topic-modal').classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    }
    function closeAddTopicModal() {
        document.getElementById('add-topic-modal').classList.add('hidden');
    }
    function openAddResourceModal(topicId) {
        document.getElementById('resource-topic-id').value = topicId;
        document.getElementById('add-resource-modal').classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    }
    function closeAddResourceModal() {
        document.getElementById('add-resource-modal').classList.add('hidden');
    }
</script>

<?php require_once __DIR__ . '/includes/layout-end.php'; ?>
