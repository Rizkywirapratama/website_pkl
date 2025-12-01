<?php
// handle_open.php
header('Content-Type: application/json');
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode tidak diizinkan.']);
    exit;
}

$nomorTiket = trim($_POST['nomorTiket'] ?? '');
$jenisGangguan = trim($_POST['jenisGangguan'] ?? '');
$keterangan = trim($_POST['keterangan'] ?? '');
$openDate = date('Y-m-d H:i:s');
$status = 'OPEN'; 

if (empty($nomorTiket) || empty($keterangan) || empty($jenisGangguan)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Semua kolom wajib diisi.']);
    exit;
}

$sql = "INSERT INTO tickets (ticket_number, issue_type, open_date, description, status) VALUES (?, ?, ?, ?, ?)";

try {
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$nomorTiket, $jenisGangguan, $openDate, $keterangan, $status]);
    
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => "Tiket **$nomorTiket** berhasil di-OPEN.", 'ticket_id' => $pdo->lastInsertId()]);

} catch (\PDOException $e) {
    $errorMessage = 'Gagal menyimpan data.';
    
    if ($e->getCode() == '23000') {
        $errorMessage = "Nomor Tiket **$nomorTiket** sudah ada dalam sistem. Harap cek kembali data Anda.";
    } else {
        $errorMessage .= ': ' . $e->getMessage();
    }
    
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $errorMessage]);
}
?>