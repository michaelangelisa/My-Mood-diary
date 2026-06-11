<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

include 'db.php';


// Check if user_id exists
$user_id = $_GET['user_id'] ?? '';

if (!$user_id) {

    echo json_encode([
        "status" => "error",
        "message" => "Missing user_id"
    ]);

    exit;
}


// Fetch moods including new fields
$stmt = $conn->prepare("
    SELECT 
        id,
        user_id,
        mood,
        note,
        activity,
        mood_intensity,
        sleep_hours,
        trigger_reason,
        created_at
    FROM moods
    WHERE user_id = ?
    ORDER BY id DESC
");

$stmt->bind_param("i", $user_id);

$stmt->execute();

$result = $stmt->get_result();

$moods = [];

while ($row = $result->fetch_assoc()) {

    $moods[] = [
        "id" => $row['id'],
        "user_id" => $row['user_id'],
        "mood" => $row['mood'],
        "note" => $row['note'],
        "activity" => $row['activity'],
        "mood_intensity" => $row['mood_intensity'],
        "sleep_hours" => $row['sleep_hours'],
        "trigger_reason" => $row['trigger_reason'],
        "created_at" => $row['created_at']
    ];
}


// Return JSON response
echo json_encode([
    "status" => "success",
    "data" => $moods
]);

$stmt->close();
$conn->close();

?>