<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $action = $_GET['action'] ?? '';
} else {
    $action = $_POST['action'] ?? '';
}

switch($action) {
    // Resource actions
    case 'get_resources':
        getResources();
        break;
    case 'add_resource':
        addResource();
        break;
    case 'update_resource':
        updateResource();
        break;
    case 'delete_resource':
        deleteResource();
        break;
    case 'toggle_favorite':
        toggleFavorite();
        break;
    
    // Study session actions
    case 'get_sessions':
        getSessions();
        break;
    case 'add_session':
        addSession();
        break;
    case 'update_session':
        updateSession();
        break;
    case 'delete_session':
        deleteSession();
        break;
    case 'update_session_status':
        updateSessionStatus();
        break;
    
    // Learning goal actions
    case 'get_goals':
        getGoals();
        break;
    case 'add_goal':
        addGoal();
        break;
    case 'update_goal':
        updateGoal();
        break;
    case 'delete_goal':
        deleteGoal();
        break;
    
    // Study notes actions
    case 'get_notes':
        getNotes();
        break;
    case 'add_note':
        addNote();
        break;
    case 'update_note':
        updateNote();
        break;
    case 'delete_note':
        deleteNote();
        break;
    case 'toggle_pin':
        togglePin();
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

// Resource functions
function getResources() {
    global $pdo;
    
    try {
        $stmt = $pdo->query("SELECT * FROM resources ORDER BY created_at DESC");
        $resources = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'resources' => $resources
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function addResource() {
    global $pdo;
    
    $title = $_POST['title'] ?? '';
    $type = $_POST['type'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $url = $_POST['url'] ?? '';
    $description = $_POST['description'] ?? '';
    
    if (empty($title) || empty($type) || empty($subject) || empty($description)) {
        echo json_encode(['success' => false, 'message' => 'All fields except URL are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO resources (title, type, subject, url, description) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$title, $type, $subject, $url, $description]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Resource added successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function updateResource() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    $title = $_POST['title'] ?? '';
    $type = $_POST['type'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $url = $_POST['url'] ?? '';
    $description = $_POST['description'] ?? '';
    
    if (empty($id) || empty($title) || empty($type) || empty($subject) || empty($description)) {
        echo json_encode(['success' => false, 'message' => 'All fields except URL are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("UPDATE resources SET title=?, type=?, subject=?, url=?, description=? WHERE id=?");
        $stmt->execute([$title, $type, $subject, $url, $description, $id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Resource updated successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function deleteResource() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Resource ID is required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM resources WHERE id=?");
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Resource deleted successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function toggleFavorite() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Resource ID is required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("UPDATE resources SET is_favorite = NOT is_favorite WHERE id=?");
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Favorite status updated'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

// Study session functions
function getSessions() {
    global $pdo;
    
    try {
        $stmt = $pdo->query("SELECT * FROM study_sessions ORDER BY scheduled_date DESC, start_time ASC");
        $sessions = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'sessions' => $sessions
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function addSession() {
    global $pdo;
    
    $subject = $_POST['subject'] ?? '';
    $topic = $_POST['topic'] ?? '';
    $scheduled_date = $_POST['scheduled_date'] ?? '';
    $start_time = $_POST['start_time'] ?? '';
    $duration = $_POST['duration'] ?? '';
    $notes = $_POST['notes'] ?? '';
    
    if (empty($subject) || empty($topic) || empty($scheduled_date) || empty($start_time) || empty($duration)) {
        echo json_encode(['success' => false, 'message' => 'All fields except notes are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO study_sessions (subject, topic, scheduled_date, start_time, duration, notes) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$subject, $topic, $scheduled_date, $start_time, $duration, $notes]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Study session added successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function updateSession() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $topic = $_POST['topic'] ?? '';
    $scheduled_date = $_POST['scheduled_date'] ?? '';
    $start_time = $_POST['start_time'] ?? '';
    $duration = $_POST['duration'] ?? '';
    $notes = $_POST['notes'] ?? '';
    
    if (empty($id) || empty($subject) || empty($topic) || empty($scheduled_date) || empty($start_time) || empty($duration)) {
        echo json_encode(['success' => false, 'message' => 'All fields except notes are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("UPDATE study_sessions SET subject=?, topic=?, scheduled_date=?, start_time=?, duration=?, notes=? WHERE id=?");
        $stmt->execute([$subject, $topic, $scheduled_date, $start_time, $duration, $notes, $id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Study session updated successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function deleteSession() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Session ID is required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM study_sessions WHERE id=?");
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Study session deleted successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function updateSessionStatus() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    $status = $_POST['status'] ?? '';
    
    if (empty($id) || empty($status)) {
        echo json_encode(['success' => false, 'message' => 'Session ID and status are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("UPDATE study_sessions SET status=? WHERE id=?");
        $stmt->execute([$status, $id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Session status updated successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

// Learning goal functions
function getGoals() {
    global $pdo;
    
    try {
        $stmt = $pdo->query("SELECT * FROM learning_goals ORDER BY target_date ASC");
        $goals = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'goals' => $goals
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function addGoal() {
    global $pdo;
    
    $subject = $_POST['subject'] ?? '';
    $goal_title = $_POST['goal_title'] ?? '';
    $description = $_POST['description'] ?? '';
    $target_date = $_POST['target_date'] ?? '';
    $progress = $_POST['progress'] ?? 0;
    
    if (empty($subject) || empty($goal_title) || empty($target_date)) {
        echo json_encode(['success' => false, 'message' => 'Subject, goal title, and target date are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO learning_goals (subject, goal_title, description, target_date, progress) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$subject, $goal_title, $description, $target_date, $progress]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Learning goal added successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function updateGoal() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $goal_title = $_POST['goal_title'] ?? '';
    $description = $_POST['description'] ?? '';
    $target_date = $_POST['target_date'] ?? '';
    $progress = $_POST['progress'] ?? 0;
    
    if (empty($id) || empty($subject) || empty($goal_title) || empty($target_date)) {
        echo json_encode(['success' => false, 'message' => 'ID, subject, goal title, and target date are required']);
        return;
    }
    
    // Auto-update status based on progress
    $status = $progress >= 100 ? 'completed' : 'active';
    
    try {
        $stmt = $pdo->prepare("UPDATE learning_goals SET subject=?, goal_title=?, description=?, target_date=?, progress=?, status=? WHERE id=?");
        $stmt->execute([$subject, $goal_title, $description, $target_date, $progress, $status, $id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Learning goal updated successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function deleteGoal() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Goal ID is required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM learning_goals WHERE id=?");
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Learning goal deleted successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

// Study notes functions
function getNotes() {
    global $pdo;
    
    try {
        $stmt = $pdo->query("SELECT * FROM study_notes ORDER BY is_pinned DESC, created_at DESC");
        $notes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'notes' => $notes
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function addNote() {
    global $pdo;
    
    $title = $_POST['title'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $content = $_POST['content'] ?? '';
    $tags = $_POST['tags'] ?? '';
    
    if (empty($title) || empty($subject) || empty($content)) {
        echo json_encode(['success' => false, 'message' => 'Title, subject, and content are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO study_notes (title, subject, content, tags) VALUES (?, ?, ?, ?)");
        $stmt->execute([$title, $subject, $content, $tags]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Study note added successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function updateNote() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    $title = $_POST['title'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $content = $_POST['content'] ?? '';
    $tags = $_POST['tags'] ?? '';
    
    if (empty($id) || empty($title) || empty($subject) || empty($content)) {
        echo json_encode(['success' => false, 'message' => 'ID, title, subject, and content are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("UPDATE study_notes SET title=?, subject=?, content=?, tags=? WHERE id=?");
        $stmt->execute([$title, $subject, $content, $tags, $id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Study note updated successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function deleteNote() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Note ID is required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM study_notes WHERE id=?");
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Study note deleted successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function togglePin() {
    global $pdo;
    
    $id = $_POST['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Note ID is required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("UPDATE study_notes SET is_pinned = NOT is_pinned WHERE id=?");
        $stmt->execute([$id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Pin status updated successfully'
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}
?>