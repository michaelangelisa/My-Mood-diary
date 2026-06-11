// app/utils/moodApi.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { API_BASE } from "./apiConfig";

// Save mood
export const saveMood = async (
  mood: string,
  note: string,
  activity?: string,
  mood_intensity?: string | number,
  sleep_hours?: string | number,
  trigger_reason?: string,
) => {
  try {
    const user_id = await AsyncStorage.getItem("user_id");
    const response = await fetch(`${API_BASE}/save_mood.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `user_id=${encodeURIComponent(user_id ?? "")}&mood=${encodeURIComponent(
        mood,
      )}&note=${encodeURIComponent(note)}&activity=${encodeURIComponent(
        activity ?? "",
      )}&mood_intensity=${encodeURIComponent(
        mood_intensity?.toString() ?? "",
      )}&sleep_hours=${encodeURIComponent(
        sleep_hours?.toString() ?? "",
      )}&trigger_reason=${encodeURIComponent(trigger_reason ?? "")}`,
    });
    const data = await response.json();
    if (data.status === "success") {
      Alert.alert("Success", "Mood saved!");
      return true;
    } else {
      Alert.alert("Error", data.message);
      return false;
    }
  } catch (error) {
    console.error(error);
    Alert.alert("Error", "Failed to save mood");
    return false;
  }
};

// Fetch moods
export const getMoods = async () => {
  const user_id = await AsyncStorage.getItem("user_id");
  if (!user_id) {
    throw new Error("No user is currently logged in. Please log in again.");
  }

  const response = await fetch(
    `${API_BASE}/get_moods.php?user_id=${encodeURIComponent(user_id)}`,
  );

  if (!response.ok) {
    throw new Error(`Network error: ${response.status}`);
  }

  const data = await response.json();
  if (data.status !== "success") {
    throw new Error(data.message || "Failed to fetch moods");
  }

  if (!Array.isArray(data.data)) {
    console.warn("getMoods returned unexpected data:", data.data);
    return [];
  }

  return data.data;
};

// Fetch user profile
export const getProfile = async () => {
  try {
    const user_id = await AsyncStorage.getItem("user_id");
    const response = await fetch(
      `${API_BASE}/get_profile.php?user_id=${user_id}`,
    );
    const data = await response.json();
    if (data.status === "success") {
      return data.data;
    } else {
      Alert.alert("Error", data.message);
      return null;
    }
  } catch (error) {
    console.error(error);
    Alert.alert("Error", "Failed to fetch profile");
    return null;
  }
};

// Update user profile
export const updateProfile = async (
  name: string,
  description: string,
  profilePicture: string,
) => {
  try {
    const user_id = await AsyncStorage.getItem("user_id");
    const response = await fetch(`${API_BASE}/update_profile.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `user_id=${user_id}&name=${encodeURIComponent(name)}&description=${encodeURIComponent(description)}&profile_picture=${encodeURIComponent(profilePicture)}`,
    });
    const data = await response.json();
    if (data.status === "success") {
      Alert.alert("Success", "Profile updated!");
    } else {
      Alert.alert("Error", data.message);
    }
  } catch (error) {
    console.error(error);
    Alert.alert("Error", "Failed to update profile");
  }
};
