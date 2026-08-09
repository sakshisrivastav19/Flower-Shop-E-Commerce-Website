<?php
/**
 * BLOOMA FLOWER SHOP — order.php
 * Handles order form submissions from the frontend.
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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    echo json_encode(['success' => false, 'message' => 'Invalid order data.']);
    exit;
}

$name = isset($data['name']) ? trim(htmlspecialchars(strip_tags($data['name']))) : '';
$phone = isset($data['phone']) ? trim(htmlspecialchars(strip_tags($data['phone']))) : '';
$email = isset($data['email']) ? trim($data['email']) : '';
$address = isset($data['address']) ? trim(htmlspecialchars(strip_tags($data['address']))) : '';
$delivery_time = isset($data['delivery_time']) ? trim(htmlspecialchars(strip_tags($data['delivery_time']))) : '';
$message = isset($data['message']) ? trim(htmlspecialchars(strip_tags($data['message']))) : '';
$items = isset($data['items']) && is_array($data['items']) ? $data['items'] : [];
$total = isset($data['total']) ? floatval($data['total']) : 0;

if (empty($name) || empty($phone) || empty($email) || empty($address) || empty($delivery_time) || empty($items) || $total <= 0) {
    echo json_encode(['success' => false, 'message' => 'Please complete the order form and add items to your cart.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

$itemsJson = json_encode($items, JSON_UNESCAPED_UNICODE);
if ($itemsJson === false) {
    echo json_encode(['success' => false, 'message' => 'Unable to process order items.']);
    exit;
}

$conn = getDB();
$stmt = $conn->prepare(
    "INSERT INTO orders (name, phone, email, address, delivery_time, message, items, total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);
if ($stmt === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to prepare the order.']);
    $conn->close();
    exit;
}
$stmt->bind_param('sssssssd', $name, $phone, $email, $address, $delivery_time, $message, $itemsJson, $total);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => true, 'message' => 'Thank you! Your order has been received.']);
} else {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Unable to submit your order at this time.']);
}
?>