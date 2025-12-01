<?php
// handle_status.php
header('Content-Type: application/json');
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode tidak diizinkan.']);
    exit;
}

$id = $_POST['id'] ?? null;
$statusAction = $_POST['status_action'] ?? null;

if (empty($id) || empty($statusAction)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ID Tiket dan Aksi (Close/Reopen) wajib diberikan.']);
    exit;
}

try {
    if ($statusAction === 'close') {
        // --- Aksi CLOSE TICKET ---
        $nomorTiket = $_POST['nomorTiket'] ?? 'N/A';
        $keterangan = trim($_POST['keterangan'] ?? '');
        $closeDate = date('Y-m-d H:i:s');
        $dokumentasiPaths = [];

        if (empty($keterangan) || empty($_FILES['dokumentasi']['name'][0])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Keterangan dan Foto Dokumentasi wajib diisi untuk menutup tiket.']);
            exit;
        }

        // Penanganan File Upload
        $targetDir = "uploads/";
        if (!is_dir($targetDir)) { mkdir($targetDir, 0777, true); }
        $fileCount = count($_FILES['dokumentasi']['name']);

        if ($fileCount < 1 || $fileCount > 3) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Wajib mengunggah minimal 1 dan maksimal 3 foto.']);
            exit;
        }

        foreach ($_FILES['dokumentasi']['name'] as $key => $name) {
            $fileName = $nomorTiket . '_' . time() . '_' . $key . '.' . pathinfo($name, PATHINFO_EXTENSION);
            $targetFilePath = $targetDir . basename($fileName);
            
            $fileExtension = strtolower(pathinfo($targetFilePath, PATHINFO_EXTENSION));
            if (in_array($fileExtension, ['jpg','png','jpeg']) && move_uploaded_file($_FILES['dokumentasi']['tmp_name'][$key], $targetFilePath)) {
                $dokumentasiPaths[] = $targetFilePath;
            } else {
                foreach($dokumentasiPaths as $path) { unlink($path); }
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Gagal upload file atau format tidak didukung (Hanya JPG/PNG).']);
                exit;
            }
        }
        $documentation_path_string = implode(",", $dokumentasiPaths);

        $sql = "UPDATE tickets SET status = 'CLOSED', close_date = ?, description = CONCAT(description, '\n\n--- PENUTUPAN ', DATE_FORMAT(?, '%Y-%m-%d %H:%i'), ' ---\n', ?), documentation_path = ? WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$closeDate, $closeDate, $keterangan, $documentation_path_string, $id]);

        http_response_code(200);
        echo json_encode(['success' => true, 'message' => "Tiket $nomorTiket berhasil di-CLOSE."]);

    } elseif ($statusAction === 'reopen') {
        // --- Aksi REOPEN TICKET ---
        $openDate = date('Y-m-d H:i:s');
        
        $sql = "UPDATE tickets SET status = 'REOPEN', open_date = ?, close_date = NULL, documentation_path = NULL WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$openDate, $id]);
        
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => "Tiket berhasil di-REOPEN. Harap segera ditindaklanjuti."]);

    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Aksi tidak valid.']);
    }

} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal mengupdate status: ' . $e->getMessage()]);
}
?>