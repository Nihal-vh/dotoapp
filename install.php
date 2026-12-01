<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';

$message = null;
$error = null;
$installed = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $selectedDriver = $_POST['db_driver'] ?? DB_DRIVER;

        if ($selectedDriver === 'sqlite') {
            $dbPath = DB_SQLITE_PATH;
            $dir = dirname($dbPath);
            if (!is_dir($dir)) {
                mkdir($dir, 0775, true);
            }
            $pdo = new PDO('sqlite:' . $dbPath, null, null, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
            ]);
            $pdo->exec('PRAGMA foreign_keys = ON;');
            $schemaSql = file_get_contents(__DIR__ . '/schema_sqlite.sql');
            if (!$schemaSql) {
                throw new Exception("schema_sqlite.sql not found");
            }
            $pdo->exec($schemaSql);
        } else {
            // Connect to MySQL server without selecting DB first, to allow auto-creation
            $dsnNoDb = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', DB_HOST, DB_PORT);
            $pdo = new PDO($dsnNoDb, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
            ]);

            $dbName = DB_NAME;
            $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            $pdo->exec("USE `{$dbName}`");

            $schemaSql = file_get_contents(__DIR__ . '/schema.sql');
            if (!$schemaSql) {
                throw new Exception("schema.sql not found or is empty");
            }
            $pdo->exec($schemaSql);
        }

        // Optional: Create initial admin user if requested
        $adminEmail = trim($_POST['admin_email'] ?? '');
        $adminPass = trim($_POST['admin_password'] ?? '');
        $adminName = trim($_POST['admin_name'] ?? '');

        if (!empty($adminEmail) && !empty($adminPass)) {
            $uuid = DB::generateUuid();
            $hash = password_hash($adminPass, PASSWORD_BCRYPT);
            $check = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $check->execute([$adminEmail]);
            if ($check->fetch()) {
                $stmt = $pdo->prepare("UPDATE users SET name = ?, password_hash = ? WHERE email = ?");
                $stmt->execute([$adminName ?: 'Developer', $hash, $adminEmail]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)");
                $stmt->execute([$uuid, $adminEmail, $adminName ?: 'Developer', $hash]);
            }
        }

        $installed = true;
        $message = "Database & tables initialized successfully! You can now log into DOTO.";
    } catch (Exception $e) {
        $error = $e->getMessage();
    }
}
?>
<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Install DOTO (PHP + SQLite/MySQL)</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#111113] text-zinc-100 min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-md bg-[#18181b] rounded-2xl p-6 shadow-2xl space-y-5">
    <div class="text-center space-y-1">
      <div class="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-zinc-950 font-bold text-lg mb-2">
        D
      </div>
      <h1 class="text-xl font-bold text-white">DOTO Database Setup</h1>
      <p class="text-xs text-zinc-400">Initialize SQLite or MySQL database in one click</p>
    </div>

    <?php if ($error): ?>
      <div class="rounded-xl bg-red-950/50 text-red-300 text-xs p-3">
        <?= htmlspecialchars($error) ?>
      </div>
    <?php endif; ?>

    <?php if ($message): ?>
      <div class="rounded-xl bg-emerald-950/50 text-emerald-300 text-xs p-3 space-y-2">
        <p><?= htmlspecialchars($message) ?></p>
        <a href="login.php" class="inline-block px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400">
          Go to Login &rarr;
        </a>
      </div>
    <?php else: ?>
      <form method="POST" class="space-y-3.5">
        <div>
          <label class="text-[11px] text-zinc-400 block mb-1">Database Engine</label>
          <select name="db_driver" class="w-full h-9 px-3 rounded-xl bg-[#202023] text-xs text-white focus:outline-none">
            <option value="mysql" <?= DB_DRIVER === 'mysql' ? 'selected' : '' ?>>MySQL (<?= htmlspecialchars(DB_HOST) ?>)</option>
            <option value="sqlite" <?= DB_DRIVER === 'sqlite' ? 'selected' : '' ?>>SQLite (Zero-config local file)</option>
          </select>
        </div>

        <div class="pt-1 border-t border-zinc-800/80">
          <p class="text-xs font-semibold text-zinc-300 mb-2">Initial Account (Optional)</p>
          <div class="space-y-2">
            <div>
              <label class="text-[11px] text-zinc-400 block mb-1">Name</label>
              <input type="text" name="admin_name" placeholder="Alex Developer" class="w-full h-9 px-3 rounded-xl bg-[#202023] text-xs text-white focus:outline-none" />
            </div>
            <div>
              <label class="text-[11px] text-zinc-400 block mb-1">Email</label>
              <input type="email" name="admin_email" placeholder="you@example.com" class="w-full h-9 px-3 rounded-xl bg-[#202023] text-xs text-white focus:outline-none" />
            </div>
            <div>
              <label class="text-[11px] text-zinc-400 block mb-1">Password</label>
              <input type="password" name="admin_password" placeholder="••••••••" class="w-full h-9 px-3 rounded-xl bg-[#202023] text-xs text-white focus:outline-none" />
            </div>
          </div>
        </div>

        <button type="submit" class="w-full h-10 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:bg-zinc-200 transition-colors cursor-pointer">
          Run Setup &amp; Create Tables
        </button>
      </form>
    <?php endif; ?>
  </div>
</body>
</html>
