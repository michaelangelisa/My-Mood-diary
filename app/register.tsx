import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { API_BASE } from "../utils/apiConfig";

import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/register.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `username=${encodeURIComponent("user")}&email=${encodeURIComponent(
          email,
        )}&password=${encodeURIComponent(password)}`,
      });

      const data = await response.json();

      if (data.status === "success") {
        await AsyncStorage.setItem("user_id", data.user_id.toString());
        Alert.alert("Success", "Account created!");
        router.replace("/");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong");
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#a3aed0"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#a3aed0"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.link}
        onPress={() => router.push("/login")}
      >
        <Text style={styles.linkText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#08101f",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#eff2ff",
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    backgroundColor: "rgba(15, 23, 42, 0.96)",
    borderColor: "rgba(148, 163, 184, 0.2)",
    borderWidth: 1,
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
    fontSize: 16,
    color: "#eff2ff",
  },
  button: {
    backgroundColor: "#4f46e5",
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    shadowColor: "#4f46e5",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 14 },
    shadowRadius: 24,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  link: {
    marginTop: 20,
    alignItems: "center",
  },
  linkText: {
    color: "#a78bfa",
    fontSize: 16,
  },
});
