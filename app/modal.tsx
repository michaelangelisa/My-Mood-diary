import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function ModalScreen() {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          Mood Tip
        </ThemedText>
        <ThemedText style={styles.description}>
          Reflect on small positive wins and focus on consistent daily check-ins
          to keep your mood flowing.
        </ThemedText>
        <Link href="/" dismissTo style={styles.link}>
          <ThemedText type="link">Back to dashboard</ThemedText>
        </Link>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#08101f",
  },
  card: {
    width: "100%",
    padding: 26,
    borderRadius: 28,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 30,
  },
  title: {
    color: "#eff2ff",
    fontSize: 28,
    marginBottom: 16,
  },
  description: {
    color: "#94a3b8",
    fontSize: 16,
    lineHeight: 24,
  },
  link: {
    marginTop: 22,
    paddingVertical: 14,
  },
});
