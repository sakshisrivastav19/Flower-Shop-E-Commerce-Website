<?php
/**
 * BLOOMA FLOWER SHOP — contact.php
 * Handles contact form submissions
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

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
// HANDLE POST
// =====================
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid method.']);
    exit;
}

$name    = isset($_POST['name']) ? trim(htmlspecialchars(strip_tags($_POST['name']))) : '';
$email   = isset($_POST['email']) ? trim($_POST['email']) : '';
$subject = isset($_POST['subject']) ? trim(htmlspecialchars(strip_tags($_POST['subject']))) : 'No Subject';
$message = isset($_POST['message']) ? trim(htmlspecialchars(strip_tags($_POST['message']))) : '';

// Debug: Log received data
error_log("Contact form - Name: '$name' (length: " . strlen($name) . "), Email: '$email' (length: " . strlen($email) . "), Message: '$message'");

if (empty($name) || empty($email) || empty($message)) {
    error_log("Validation FAILED - Name empty: " . (empty($name) ? 'YES' : 'NO') . ", Email empty: " . (empty($email) ? 'YES' : 'NO') . ", Message empty: " . (empty($message) ? 'YES' : 'NO'));
    echo json_encode(['success' => false, 'message' => 'Please fill all required fields.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email.']);
    exit;
}

// =====================
// SAVE TO DB
// =====================
$conn = getDB();

$stmt = $conn->prepare("
    INSERT INTO contact_messages (name, email, subject, message, created_at)
    VALUES (?, ?, ?, ?, NOW())
");
$stmt->bind_param('ssss', $name, $email, $subject, $message);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();

    // Optional: notify admin by email
    // mail('hello@bloomaflowers.in', "New Message: $subject", "$name wrote:\n\n$message\n\nReply: $email");

    echo json_encode([
        'success' => true,
        'message' => "✉️ Thank you, $name! We'll reply to $email shortly."
    ]);
} else {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Failed to send message. Try again.']);
}
?>