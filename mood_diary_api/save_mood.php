<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

include 'db.php';

// Collect POST data
$user_id = $_POST['user_id'];
$mood = $_POST['mood'];
$note = $_POST['note'];

$activity = $_POST['activity'];
$mood_intensity = $_POST['mood_intensity'];
$sleep_hours = $_POST['sleep_hours'];
$trigger_reason = $_POST['trigger_reason'];


// Insert into database
$stmt = $conn->prepare("
    INSERT INTO moods 
    (
        user_id,
        mood,
        note,
        activity,
        mood_intensity,
        sleep_hours,
        trigger_reason
    ) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
");

$stmt->bind_param(
    "isssiss",
    $user_id,
    $mood,
    $note,
    $activity,
    $mood_intensity,
    $sleep_hours,
    $trigger_reason
);


// Execute query
if ($stmt->execute()) {

    echo json_encode([
        "status" => "success",
        "message" => "Mood saved successfully"
    ]);

} else {

    echo json_encode([
        "status" => "error",
        "message" => "Failed to save mood"
    ]);
}

$stmt->close();
$conn->close();

?>