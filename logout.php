<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';

logoutUser();
setFlash('info', 'You have been logged out.');
redirect('login.php');
