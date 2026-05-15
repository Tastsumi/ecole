<?php
$start = microtime(true);
try {
    $pdo = new PDO("mysql:host=127.0.0.1;dbname=bank_system", "root", "");
    echo "Connection took: " . (microtime(true) - $start) . "s\n";
    $start = microtime(true);
    $pdo->query("SELECT 1");
    echo "Query took: " . (microtime(true) - $start) . "s\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
