<?php
/**
 * BLOOMA FLOWER SHOP — auth.php
 * Handles user registration and login
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

session_start();

// =====================
// DB CONFIG
// =====================
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'shop');

function getDB() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
        exit;
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}

// =====================
// CREATE USERS TABLE
// =====================
function ensureUsersTable($conn) {
    $conn->query("
        CREATE TABLE IF NOT EXISTS users (
            id           INT AUTO_INCREMENT PRIMARY KEY,
            username     VARCHAR(50)  NOT NULL UNIQUE,
            email        VARCHAR(200) NOT NULL UNIQUE,
            password     VARCHAR(255) NOT NULL,
            full_name    VARCHAR(150) DEFAULT '',
            phone        VARCHAR(20)  DEFAULT '',
            created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_username (username),
            INDEX idx_email (email)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");
}

// =====================
// ROUTING
// =====================
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid method.']);
    exit;
}

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    echo json_encode(['success' => false, 'message' => 'Invalid request data.']);
    exit;
}

$action = isset($data['action']) ? $data['action'] : '';

$conn = getDB();
ensureUsersTable($conn);

switch ($action) {

    // =====================
    // REGISTER
    // =====================
    case 'register':
        $username  = isset($data['username'])  ? trim($data['username'])  : '';
        $email     = isset($data['email'])     ? trim($data['email'])     : '';
        $password  = isset($data['password'])  ? $data['password']        : '';
        $full_name = isset($data['full_name']) ? trim($data['full_name']) : '';
        $phone     = isset($data['phone'])     ? trim($data['phone'])     : '';

        // Validations
        if (empty($username) || empty($email) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Username, email and password are required.']);
            $conn->close(); exit;
        }
        if (strlen($username) < 3 || strlen($username) > 30) {
            echo json_encode(['success' => false, 'message' => 'Username must be 3–30 characters.']);
            $conn->close(); exit;
        }
        if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
            echo json_encode(['success' => false, 'message' => 'Username can only contain letters, numbers and underscores.']);
            $conn->close(); exit;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'Invalid email address.']);
            $conn->close(); exit;
        }
        if (strlen($password) < 6) {
            echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
            $conn->close(); exit;
        }

        // Check uniqueness
        $check = $conn->prepare("SELECT id, username, email FROM users WHERE username = ? OR email = ?");
        $check->bind_param('ss', $username, $email);
        $check->execute();
        $result = $check->get_result();
        if ($result->num_rows > 0) {
            $existing = $result->fetch_assoc();
            if (strtolower($existing['username']) === strtolower($username)) {
                echo json_encode(['success' => false, 'message' => 'Username "' . htmlspecialchars($username) . '" is already taken. Please choose another.']);
            } else {
                echo json_encode(['success' => false, 'message' => 'An account with this email already exists. Please login instead.']);
            }
            $check->close(); $conn->close(); exit;
        }
        $check->close();

        // Hash password and insert
        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $conn->prepare("INSERT INTO users (username, email, password, full_name, phone) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param('sssss', $username, $email, $hashed, $full_name, $phone);

        if ($stmt->execute()) {
            $user_id = $conn->insert_id;
            $_SESSION['shop_user'] = [
                'id'        => $user_id,
                'username'  => $username,
                'email'     => $email,
                'full_name' => $full_name,
            ];
            $stmt->close(); $conn->close();
            echo json_encode([
                'success'  => true,
                'message'  => 'Welcome to Blooma, ' . $username . '! 🌸',
                'user'     => ['id' => $user_id, 'username' => $username, 'email' => $email, 'full_name' => $full_name]
            ]);
        } else {
            $stmt->close(); $conn->close();
            echo json_encode(['success' => false, 'message' => 'Registration failed. Please try again.']);
        }
        break;

    // =====================
    // LOGIN
    // =====================
    case 'login':
        $identifier = isset($data['identifier']) ? trim($data['identifier']) : ''; // username OR email
        $password   = isset($data['password'])   ? $data['password']         : '';

        if (empty($identifier) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Please enter your username/email and password.']);
            $conn->close(); exit;
        }

        // Find by username or email
        $stmt = $conn->prepare("SELECT id, username, email, password, full_name FROM users WHERE username = ? OR email = ? LIMIT 1");
        $stmt->bind_param('ss', $identifier, $identifier);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            echo json_encode(['success' => false, 'message' => 'No account found with that username or email.']);
            $stmt->close(); $conn->close(); exit;
        }

        $user = $result->fetch_assoc();
        $stmt->close();

        if (!password_verify($password, $user['password'])) {
            echo json_encode(['success' => false, 'message' => 'Incorrect password. Please try again.']);
            $conn->close(); exit;
        }

        $_SESSION['shop_user'] = [
            'id'        => $user['id'],
            'username'  => $user['username'],
            'email'     => $user['email'],
            'full_name' => $user['full_name'],
        ];

        $conn->close();
        echo json_encode([
            'success'  => true,
            'message'  => 'Welcome back, ' . $user['username'] . '! 🌸',
            'user'     => ['id' => $user['id'], 'username' => $user['username'], 'email' => $user['email'], 'full_name' => $user['full_name']]
        ]);
        break;

    // =====================
    // LOGOUT
    // =====================
    case 'logout':
        session_destroy();
        $conn->close();
        echo json_encode(['success' => true, 'message' => 'Logged out successfully.']);
        break;

    // =====================
    // CHECK SESSION
    // =====================
    case 'check':
        $conn->close();
        if (isset($_SESSION['shop_user'])) {
            echo json_encode(['success' => true, 'user' => $_SESSION['shop_user']]);
        } else {
            echo json_encode(['success' => false, 'user' => null]);
        }
        break;

    default:
        $conn->close();
        echo json_encode(['success' => false, 'message' => 'Unknown action.']);
}
?>