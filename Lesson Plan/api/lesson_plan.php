<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

$dataDir = __DIR__ . '/../data';
$storeFile = $dataDir . '/lesson_plans_store.json';

if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}

function readPlansStore($file) {
    if (!file_exists($file)) {
        return [];
    }
    $fp = @fopen($file, 'r');
    if (!$fp) return [];
    flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function writePlansStore($file, $plans) {
    $fp = @fopen($file, 'c+');
    if (!$fp) return false;
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode(array_values($plans), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

$action = isset($_GET['action']) ? trim($_GET['action']) : 'list';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'list' && $method === 'GET') {
    $plans = readPlansStore($storeFile);
    $dept = isset($_GET['department']) ? trim($_GET['department']) : '';
    $faculty = isset($_GET['faculty']) ? trim($_GET['faculty']) : '';
    $course = isset($_GET['course_code']) ? trim($_GET['course_code']) : '';

    $filtered = array_filter($plans, function($p) use ($dept, $faculty, $course) {
        if ($dept !== '' && strcasecmp($p['department_name'] ?? '', $dept) !== 0) return false;
        if ($faculty !== '' && strcasecmp($p['faculty_name'] ?? '', $faculty) !== 0) return false;
        if ($course !== '' && strcasecmp($p['course_code'] ?? '', $course) !== 0) return false;
        return true;
    });

    usort($filtered, function($a, $b) {
        return strcmp($b['updated_at'] ?? '', $a['updated_at'] ?? '');
    });

    echo json_encode(['success' => true, 'data' => array_values($filtered)]);
    exit;
}

if ($action === 'save' && $method === 'POST') {
    $raw = file_get_contents('php://input');
    $payload = json_decode($raw, true);
    if (!is_array($payload) || empty($payload['id'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Invalid lesson plan payload']);
        exit;
    }

    $plans = readPlansStore($storeFile);
    $payload['updated_at'] = date('c');
    if (empty($payload['status'])) {
        $payload['status'] = 'Submitted';
    }

    $found = false;
    foreach ($plans as $idx => $existing) {
        if (($existing['id'] ?? '') === $payload['id']) {
            $plans[$idx] = $payload;
            $found = true;
            break;
        }
    }
    if (!$found) {
        array_unshift($plans, $payload);
    }

    if (!writePlansStore($storeFile, $plans)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Failed to persist lesson plan']);
        exit;
    }

    echo json_encode(['success' => true, 'data' => $payload]);
    exit;
}

if ($action === 'delete' && $method === 'POST') {
    $raw = file_get_contents('php://input');
    $payload = json_decode($raw, true);
    $id = is_array($payload) ? ($payload['id'] ?? '') : '';
    if (!$id) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Missing id']);
        exit;
    }

    $plans = readPlansStore($storeFile);
    $plans = array_values(array_filter($plans, function($p) use ($id) {
        return ($p['id'] ?? '') !== $id;
    }));
    writePlansStore($storeFile, $plans);
    echo json_encode(['success' => true]);
    exit;
}

http_response_code(400);
echo json_encode(['success' => false, 'error' => 'Unsupported action']);
