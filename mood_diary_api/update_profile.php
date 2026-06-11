<?php
include 'db.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $user_id = $_POST['user_id'] ?? '';
    $name = $_POST['name'] ?? '';
    $description = $_POST['description'] ?? '';
    $profile_picture = $_POST['profile_picture'] ?? '';

    if (empty($user_id)) {
        echo json_encode(["status" => "error", "message" => "User ID required"]);
        exit();
    }

    $stmt = $conn->prepare("UPDATE users SET name = ?, description = ?, profile_picture = ? WHERE id = ?");
    $stmt->bind_param("sssi", $name, $description, $profile_picture, $user_id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Profile updated"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Update failed"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}
?>