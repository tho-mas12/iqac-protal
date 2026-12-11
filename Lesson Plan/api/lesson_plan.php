<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

define('LP_DB_HOST', '127.0.0.1');
define('LP_DB_NAME', 'iqac_lesson_plan');
define('LP_DB_USER', 'iqac_user');
define('LP_DB_PASS', 'sjcIQAC-portal26');

function getAuthenticatedIQACUser() {
    $cookieHeader = $_SERVER['HTTP_COOKIE'] ?? '';
    if (empty($cookieHeader)) {
        return null;
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'GET',
            'header' => "Cookie: " . $cookieHeader . "\r\nAccept: application/json\r\n",
            'timeout' => 5,
            'ignore_errors' => true
        ]
    ]);

    $resp = @file_get_contents('http://127.0.0.1:3000/api/auth/me', false, $ctx);
    if ($resp === false) {
        return null;
    }
    $json = json_decode($resp, true);
    if (is_array($json) && !empty($json['authenticated']) && !empty($json['user'])) {
        return $json['user'];
    }
    return null;
}

function isSuperAdminUser($user) {
    if (!is_array($user)) return false;
    $role = strtoupper((string)($user['role'] ?? ''));
    return in_array($role, ['ADMIN', 'DIRECTOR', 'ADMINISTRATOR'], true);
}

function getLessonPlanPDO() {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . LP_DB_HOST . ';dbname=' . LP_DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, LP_DB_USER, LP_DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => true,
        ]);
    }
    return $pdo;
}

function formatStageFields($fields) {
    if (!is_array($fields) || empty($fields)) return '';
    $lines = [];
    foreach ($fields as $k => $v) {
        if (is_array($v)) {
            $val = implode(', ', array_filter(array_map('trim', $v)));
        } else {
            $val = trim((string)$v);
        }
        if ($val !== '') {
            $label = ucwords(str_replace('_', ' ', (string)$k));
            $lines[] = $label . ': ' . $val;
        }
    }
    return implode("\n", $lines);
}

$action = isset($_GET['action']) ? trim($_GET['action']) : 'list';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $authUser = getAuthenticatedIQACUser();
    if (!$authUser) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Unauthorized. Please sign in to the IQAC Portal.']);
        exit;
    }

    $isAdmin = isSuperAdminUser($authUser);
    $authUsername = trim((string)($authUser['username'] ?? ''));
    $authName = trim((string)($authUser['name'] ?? ''));

    $pdo = getLessonPlanPDO();

    if ($action === 'list' && $method === 'GET') {
        $where = [];
        $params = [];
        $scope = isset($_GET['scope']) ? trim($_GET['scope']) : 'mine';

        if (!$isAdmin || $scope !== 'all') {
            $where[] = '(LOWER(username) = LOWER(:auth_user) OR (faculty_name <> "" AND LOWER(faculty_name) = LOWER(:auth_name)))';
            $params[':auth_user'] = $authUsername;
            $params[':auth_name'] = $authName;
        } else {
            if (!empty($_GET['department'])) {
                $where[] = 'LOWER(department_name) = LOWER(:dept)';
                $params[':dept'] = trim($_GET['department']);
            }
            if (!empty($_GET['faculty'])) {
                $where[] = 'LOWER(faculty_name) = LOWER(:fac)';
                $params[':fac'] = trim($_GET['faculty']);
            }
            if (!empty($_GET['course_code'])) {
                $where[] = 'LOWER(course_code) = LOWER(:cc)';
                $params[':cc'] = trim($_GET['course_code']);
            }
        }

        $sql = 'SELECT * FROM iqac_lesson_plan';
        if ($where) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY updated_at DESC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $out = [];
        foreach ($rows as $r) {
            $decoded = json_decode($r['raw_json'] ?? '', true);
            if (is_array($decoded)) {
                $decoded['db_columns'] = $r;
                unset($decoded['db_columns']['raw_json']);
                $out[] = $decoded;
            } else {
                $out[] = $r;
            }
        }

        echo json_encode(['success' => true, 'data' => $out], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($action === 'save' && $method === 'POST') {
        $raw = file_get_contents('php://input');
        $p = json_decode($raw, true);
        if (!is_array($p) || empty($p['id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid lesson plan payload']);
            exit;
        }

        // Enforce ownership for non-admin users
        if (!$isAdmin) {
            $p['username'] = $authUsername;
            if ($authName !== '') {
                $p['faculty_name'] = $authName;
            }
            $deptNameFromAuth = trim((string)($authUser['department']['name'] ?? $authUser['departmentName'] ?? ''));
            if ($deptNameFromAuth !== '' && empty($p['department_name'])) {
                $p['department_name'] = $deptNameFromAuth;
            }
        }

        $durs = is_array($p['stage_durations'] ?? null) ? $p['stage_durations'] : [];
        $stages = is_array($p['stages'] ?? null) ? $p['stages'] : [];
        $asst = is_array($p['assessment'] ?? null) ? $p['assessment'] : [];
        $formative = is_array($asst['formative'] ?? null) ? $asst['formative'] : [];
        $assignment = is_array($asst['assignment'] ?? null) ? $asst['assignment'] : [];

        $mMins = (int)($durs['motivation'] ?? 0);
        $rMins = (int)($durs['recapitulation'] ?? 0);
        $lMins = (int)($durs['lecture'] ?? 0);
        $pMins = (int)($durs['presentation'] ?? 0);
        $aMins = (int)($durs['activity'] ?? 0);
        $cMins = (int)($durs['consolidation'] ?? 0);
        $sMins = (int)($durs['assessment'] ?? 0);
        $totalDur = $mMins + $rMins + $lMins + $pMins + $aMins + $cMins + $sMins;

        $selectedCos = is_array($p['selected_cos'] ?? null) ? implode(', ', $p['selected_cos']) : (string)($p['selected_cos'] ?? '');

        $sql = "INSERT INTO iqac_lesson_plan (
            id, username, department_name, faculty_name, course_code, course_title, programme,
            semester, credits, course_hours, selected_unit, unit_topic, selected_cos,
            lesson_date, day_order, hour_slot, total_duration,
            motivation_mins, motivation_strategy, motivation_details,
            recapitulation_mins, recapitulation_strategy, recapitulation_details,
            lecture_mins, lecture_strategy, lecture_details,
            presentation_mins, presentation_strategy, presentation_details,
            activity_mins, activity_strategy, activity_details,
            consolidation_mins, consolidation_strategy, consolidation_details,
            assessment_mins, formative_strategy, formative_details,
            include_assignment, assignment_type, assignment_details,
            status, raw_json
        ) VALUES (
            :id, :username, :department_name, :faculty_name, :course_code, :course_title, :programme,
            :semester, :credits, :course_hours, :selected_unit, :unit_topic, :selected_cos,
            :lesson_date, :day_order, :hour_slot, :total_duration,
            :motivation_mins, :motivation_strategy, :motivation_details,
            :recapitulation_mins, :recapitulation_strategy, :recapitulation_details,
            :lecture_mins, :lecture_strategy, :lecture_details,
            :presentation_mins, :presentation_strategy, :presentation_details,
            :activity_mins, :activity_strategy, :activity_details,
            :consolidation_mins, :consolidation_strategy, :consolidation_details,
            :assessment_mins, :formative_strategy, :formative_details,
            :include_assignment, :assignment_type, :assignment_details,
            :status, :raw_json
        ) ON DUPLICATE KEY UPDATE
            username = VALUES(username),
            department_name = VALUES(department_name),
            faculty_name = VALUES(faculty_name),
            course_code = VALUES(course_code),
            course_title = VALUES(course_title),
            programme = VALUES(programme),
            semester = VALUES(semester),
            credits = VALUES(credits),
            course_hours = VALUES(course_hours),
            selected_unit = VALUES(selected_unit),
            unit_topic = VALUES(unit_topic),
            selected_cos = VALUES(selected_cos),
            lesson_date = VALUES(lesson_date),
            day_order = VALUES(day_order),
            hour_slot = VALUES(hour_slot),
            total_duration = VALUES(total_duration),
            motivation_mins = VALUES(motivation_mins),
            motivation_strategy = VALUES(motivation_strategy),
            motivation_details = VALUES(motivation_details),
            recapitulation_mins = VALUES(recapitulation_mins),
            recapitulation_strategy = VALUES(recapitulation_strategy),
            recapitulation_details = VALUES(recapitulation_details),
            lecture_mins = VALUES(lecture_mins),
            lecture_strategy = VALUES(lecture_strategy),
            lecture_details = VALUES(lecture_details),
            presentation_mins = VALUES(presentation_mins),
            presentation_strategy = VALUES(presentation_strategy),
            presentation_details = VALUES(presentation_details),
            activity_mins = VALUES(activity_mins),
            activity_strategy = VALUES(activity_strategy),
            activity_details = VALUES(activity_details),
            consolidation_mins = VALUES(consolidation_mins),
            consolidation_strategy = VALUES(consolidation_strategy),
            consolidation_details = VALUES(consolidation_details),
            assessment_mins = VALUES(assessment_mins),
            formative_strategy = VALUES(formative_strategy),
            formative_details = VALUES(formative_details),
            include_assignment = VALUES(include_assignment),
            assignment_type = VALUES(assignment_type),
            assignment_details = VALUES(assignment_details),
            status = VALUES(status),
            raw_json = VALUES(raw_json)";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':id' => (string)$p['id'],
            ':username' => (string)($p['username'] ?? $authUsername),
            ':department_name' => (string)($p['department_name'] ?? ''),
            ':faculty_name' => (string)($p['faculty_name'] ?? ''),
            ':course_code' => (string)($p['course_code'] ?? ''),
            ':course_title' => (string)($p['course_title'] ?? ''),
            ':programme' => (string)($p['programme'] ?? ''),
            ':semester' => (string)($p['semester'] ?? ''),
            ':credits' => (string)($p['credits'] ?? ''),
            ':course_hours' => (string)($p['course_hours'] ?? ''),
            ':selected_unit' => (string)($p['selected_unit'] ?? ''),
            ':unit_topic' => (string)($p['unit_topic'] ?? ''),
            ':selected_cos' => $selectedCos,
            ':lesson_date' => (string)($p['lesson_date'] ?? ''),
            ':day_order' => (string)($p['day_order'] ?? ''),
            ':hour_slot' => (string)($p['hour_slot'] ?? ''),
            ':total_duration' => $totalDur,
            ':motivation_mins' => $mMins,
            ':motivation_strategy' => (string)($stages['motivation']['selection'] ?? ''),
            ':motivation_details' => formatStageFields($stages['motivation']['fields'] ?? []),
            ':recapitulation_mins' => $rMins,
            ':recapitulation_strategy' => (string)($stages['recapitulation']['selection'] ?? ''),
            ':recapitulation_details' => formatStageFields($stages['recapitulation']['fields'] ?? []),
            ':lecture_mins' => $lMins,
            ':lecture_strategy' => (string)($stages['lecture']['selection'] ?? ''),
            ':lecture_details' => formatStageFields($stages['lecture']['fields'] ?? []),
            ':presentation_mins' => $pMins,
            ':presentation_strategy' => (string)($stages['presentation']['selection'] ?? ''),
            ':presentation_details' => formatStageFields($stages['presentation']['fields'] ?? []),
            ':activity_mins' => $aMins,
            ':activity_strategy' => (string)($stages['activity']['selection'] ?? ''),
            ':activity_details' => formatStageFields($stages['activity']['fields'] ?? []),
            ':consolidation_mins' => $cMins,
            ':consolidation_strategy' => (string)($stages['consolidation']['selection'] ?? ''),
            ':consolidation_details' => formatStageFields($stages['consolidation']['fields'] ?? []),
            ':assessment_mins' => $sMins,
            ':formative_strategy' => (string)($formative['selection'] ?? ''),
            ':formative_details' => formatStageFields($formative['fields'] ?? []),
            ':include_assignment' => !empty($asst['include_assignment']) ? 1 : 0,
            ':assignment_type' => (string)($assignment['selection'] ?? ''),
            ':assignment_details' => formatStageFields($assignment['fields'] ?? []),
            ':status' => (string)($p['status'] ?? 'Submitted'),
            ':raw_json' => json_encode($p, JSON_UNESCAPED_UNICODE)
        ]);

        echo json_encode(['success' => true, 'id' => $p['id']], JSON_UNESCAPED_UNICODE);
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
        if ($isAdmin) {
            $stmt = $pdo->prepare('DELETE FROM iqac_lesson_plan WHERE id = :id');
            $stmt->execute([':id' => $id]);
        } else {
            $stmt = $pdo->prepare('DELETE FROM iqac_lesson_plan WHERE id = :id AND (LOWER(username) = LOWER(:auth_user) OR LOWER(faculty_name) = LOWER(:auth_name))');
            $stmt->execute([':id' => $id, ':auth_user' => $authUsername, ':auth_name' => $authName]);
        }
        echo json_encode(['success' => true]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Unsupported action']);
} catch (Throwable $t) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $t->getMessage()]);
}
