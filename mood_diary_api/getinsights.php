<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

include 'db.php';


// Get user ID
$user_id = $_GET['user_id'] ?? '';

if (!$user_id) {

    echo json_encode([
        "status" => "error",
        "message" => "Missing user_id"
    ]);

    exit;
}



// MOST COMMON MOOD
$moodQuery = $conn->prepare("
    SELECT mood, COUNT(*) as total
    FROM moods
    WHERE user_id = ?
    GROUP BY mood
    ORDER BY total DESC
    LIMIT 1
");

$moodQuery->bind_param("i", $user_id);
$moodQuery->execute();

$moodResult = $moodQuery->get_result()->fetch_assoc();

$most_common_mood = $moodResult['mood'] ?? "No data";



$triggerQuery = $conn->prepare("
    SELECT trigger_reason, COUNT(*) as total
    FROM moods
    WHERE user_id = ?
    AND trigger_reason IS NOT NULL
    AND trigger_reason != ''
    GROUP BY trigger_reason
    ORDER BY total DESC
    LIMIT 1
");

$triggerQuery->bind_param("i", $user_id);
$triggerQuery->execute();

$triggerResult = $triggerQuery->get_result()->fetch_assoc();

$top_trigger = $triggerResult['trigger_reason'] ?? "No trigger data";


// 3. HAPPIEST ACTIVITY
$activityQuery = $conn->prepare("
    SELECT activity, COUNT(*) as total
    FROM moods
    WHERE user_id = ?
    AND mood IN ('Happy', 'Excited', 'Calm')
    GROUP BY activity
    ORDER BY total DESC
    LIMIT 1
");

$activityQuery->bind_param("i", $user_id);
$activityQuery->execute();

$activityResult = $activityQuery->get_result()->fetch_assoc();

$best_activity = $activityResult['activity'] ?? "No activity data";


// AVERAGE SLEEP HOURS
$sleepQuery = $conn->prepare("
    SELECT AVG(sleep_hours) as avg_sleep
    FROM moods
    WHERE user_id = ?
");

$sleepQuery->bind_param("i", $user_id);
$sleepQuery->execute();

$sleepResult = $sleepQuery->get_result()->fetch_assoc();

$average_sleep = round($sleepResult['avg_sleep'] ?? 0, 1);

// 5. POSITIVE VS NEGATIVE
$positive_moods = ['happy', 'excited', 'calm'];
$negative_moods = ['sad', 'angry', 'stressed'];

$positive_count = 0;
$negative_count = 0;

$countQuery = $conn->prepare("
    SELECT mood
    FROM moods
    WHERE user_id = ?
");

$countQuery->bind_param("i", $user_id);
$countQuery->execute();

$countResult = $countQuery->get_result();

while ($row = $countResult->fetch_assoc()) {
    $mood_lower = strtolower($row['mood']);

    if (strpos($mood_lower, 'happy') !== false || strpos($mood_lower, 'excited') !== false || strpos($mood_lower, 'calm') !== false) {
        $positive_count++;
    }

    if (strpos($mood_lower, 'sad') !== false || strpos($mood_lower, 'angry') !== false || strpos($mood_lower, 'stressed') !== false) {
        $negative_count++;
    }
}


$recommendations = [];


// Mood balance insight
if ($negative_count > $positive_count) {

    $recommendations[] =
    "You have logged more negative moods recently. Consider taking breaks and engaging in relaxing activities.";

} else {

    $recommendations[] =
    "Your recent moods are mostly positive. Keep maintaining healthy habits.";
}


// Sleep insight
if ($average_sleep < 6) {

    $recommendations[] =
    "Low sleep levels may be affecting your mood. Try improving your sleep routine.";

} else {

    $recommendations[] =
    "Your sleep patterns appear healthy.";
}


// Activity insight
if ($best_activity != "No activity data") {

    $recommendations[] =
    "You tend to feel better during: " . $best_activity . ". Consider doing it more often.";
}


// Trigger insight
if ($top_trigger != "No trigger data") {

    $recommendations[] =
    "Your most common mood trigger appears to be: " . $top_trigger . ".";
}

// FINAL RESPONSE
echo json_encode([

    "status" => "success",

    "insights" => [

        "most_common_mood" => $most_common_mood,

        "top_trigger" => $top_trigger,

        "best_activity" => $best_activity,

        "average_sleep_hours" => $average_sleep,

        "positive_moods" => $positive_count,

        "negative_moods" => $negative_count,

        "recommendations" => $recommendations
    ]
]);


// Close connections
$conn->close();

?>