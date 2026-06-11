import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTabBarAutoHide } from "../../components/HideOnScrollTabBar";
import { getProfile, updateProfile } from "../../utils/moodApi";

export default function ProfileScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [profilePicture, setProfilePicture] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const data = await getProfile();
    if (data) {
      setEmail(data.email || "");
      setName(data.name || "");
      setDescription(data.description || "");
      setProfilePicture(data.profile_picture || "");
    }
  };

  const handleUpdateProfile = async () => {
    await updateProfile(name, description, profilePicture);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please grant permission to access photos",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      base64: true,
    });

    if (!result.canceled) {
      setProfilePicture(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const { onScroll } = useTabBarAutoHide();

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("user_id");
      Alert.alert("Logged Out", "You have been logged out successfully");
      router.replace("/login");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to log out");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      <Text style={styles.title}>Profile</Text>

      <View style={styles.profilePictureContainer}>
        <TouchableOpacity onPress={pickImage}>
          {profilePicture ? (
            <Image
              source={{ uri: profilePicture }}
              style={styles.profilePicture}
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>Tap to add photo</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoLabel}>Email</Text>
        <Text style={styles.infoValue}>{email}</Text>
      </View>

      <View style={styles.inputBox}>
        <Text style={styles.inputLabel}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#a3aed0"
        />
      </View>

      <View style={styles.inputBox}>
        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="Tell us about yourself"
          placeholderTextColor="#a3aed0"
          multiline
          numberOfLines={3}
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleUpdateProfile}>
        <Text style={styles.saveText}>Save Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#08101f",
  },
  content: {
    padding: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#eff2ff",
    marginBottom: 24,
  },
  profilePictureContainer: {
    marginBottom: 24,
  },
  profilePicture: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#4f46e5",
  },
  placeholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(148, 163, 184, 0.18)",
  },
  placeholderText: {
    color: "#94a3b8",
    fontSize: 14,
    textAlign: "center",
  },
  infoBox: {
    width: "100%",
    padding: 24,
    borderRadius: 28,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    marginBottom: 16,
  },
  infoLabel: { fontSize: 15, color: "#94a3b8" },
  infoValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#eff2ff",
    marginTop: 8,
  },
  inputBox: {
    width: "100%",
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 15,
    color: "#94a3b8",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    color: "#eff2ff",
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "#4f46e5",
    padding: 16,
    borderRadius: 18,
    width: "100%",
    alignItems: "center",
    marginBottom: 16,
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  logoutButton: {
    backgroundColor: "#ef4444",
    padding: 16,
    borderRadius: 18,
    width: "100%",
    alignItems: "center",
  },
  logoutText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
