<?php

$host = 'localhost';
$db   = 'telkomakses_pkl'; 
$user = 'root';        
$pass = '';             
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, 
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,      
    PDO::ATTR_EMULATE_PREPARES   => false,                 
];

try {
     $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
     http_response_code(500);
     error_log("Database Connection Error: " . $e->getMessage());
     echo json_encode(['success' => false, 'message' => 'Koneksi database gagal. Harap periksa file koneksi.php.']);
     exit;
}
?>