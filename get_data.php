<?php
// get_data.php
header('Content-Type: application/json');
require_once 'koneksi.php';

try {
    $stmt = $pdo->query("SELECT id, ticket_number, issue_type, open_date, description, close_date, status, documentation_path FROM tickets ORDER BY created_at DESC");
    $data = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode($data);

} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal mengambil data dari database: ' . $e->getMessage()]);
}
?>