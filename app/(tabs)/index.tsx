import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { saveMood } from "../../utils/moodApi";

const moodOptions = [
  "😊 Happy",
  "😐 Neutral",
  "😢 Sad",
  "😡 Stressed",
  "🤩 Excited",
];

export default function Home() {
  const [selectedMood, setSelectedMood] = useState<string>(moodOptions[0]);
  const [note, setNote] = useState("");
  const [activity, setActivity] = useState("");
  const [moodIntensity, setMoodIntensity] = useState("");
  const [sleepHours, setSleepHours] = useState("");
  const [triggerReason, setTriggerReason] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const saved = await saveMood(
      selectedMood,
      note,
      activity,
      moodIntensity,
      sleepHours,
      triggerReason,
    );
    setSaving(false);

    if (saved) {
      setSuccessMessage("Your mood has been logged successfully.");
      setNote("");
      setActivity("");
      setMoodIntensity("");
      setSleepHours("");
      setTriggerReason("");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>How are you feeling today?</Text>
      <Text style={styles.subtitle}>
        Log your mood, activity, sleep, and trigger to uncover patterns.
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Mood</Text>
        <View style={styles.buttonGrid}>
          {moodOptions.map((mood) => {
            const selected = mood === selectedMood;
            return (
              <TouchableOpacity
                key={mood}
                style={[
                  styles.moodPill,
                  selected ? styles.moodPillSelected : null,
                ]}
                onPress={() => setSelectedMood(mood)}
              >
                <Text
                  style={
                    selected ? styles.moodPillTextSelected : styles.moodPillText
                  }
                >
                  {mood}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add a note</Text>
        <TextInput
          placeholder="What happened today?"
          placeholderTextColor="#a3aed0"
          value={note}
          onChangeText={(text) => {
            setNote(text);
            setSuccessMessage("");
          }}
          style={[styles.input, styles.largeInput]}
          multiline
        />
      </View>

      <View style={styles.sectionRow}>
        <View style={[styles.halfSection, styles.spacingRight]}>
          <Text style={styles.sectionTitle}>Activity</Text>
          <TextInput
            placeholder="e.g. Walk, reading"
            placeholderTextColor="#a3aed0"
            value={activity}
            onChangeText={(text) => setActivity(text)}
            style={styles.input}
          />
        </View>
        <View style={styles.halfSection}>
          <Text style={styles.sectionTitle}>Intensity (1-5)</Text>
          <TextInput
            placeholder="3"
            placeholderTextColor="#a3aed0"
            keyboardType="numeric"
            value={moodIntensity}
            onChangeText={(text) => setMoodIntensity(text)}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.sectionRow}>
        <View style={[styles.halfSection, styles.spacingRight]}>
          <Text style={styles.sectionTitle}>Sleep hours</Text>
          <TextInput
            placeholder="7.5"
            placeholderTextColor="#a3aed0"
            keyboardType="numeric"
            value={sleepHours}
            onChangeText={(text) => setSleepHours(text)}
            style={styles.input}
          />
        </View>
        <View style={styles.halfSection}>
          <Text style={styles.sectionTitle}>Trigger reason</Text>
          <TextInput
            placeholder="What triggered this mood?"
            placeholderTextColor="#a3aed0"
            value={triggerReason}
            onChangeText={(text) => setTriggerReason(text)}
            style={styles.input}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.saveButton, saving ? styles.saveButtonDisabled : null]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? "Saving mood..." : "Save mood entry"}
        </Text>
      </TouchableOpacity>

      {successMessage ? (
        <Text style={styles.successText}>{successMessage}</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#08101f",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#eff2ff",
    marginBottom: 8,
  },
  subtitle: {
    color: "#94a3b8",
    marginBottom: 20,
    fontSize: 16,
    lineHeight: 22,
  },
  section: {
    marginBottom: 18,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  halfSection: {
    flex: 1,
  },
  spacingRight: {
    marginRight: 12,
  },
  sectionTitle: {
    color: "#cbd5e1",
    marginBottom: 10,
    fontSize: 14,
    fontWeight: "700",
  },
  input: {
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    color: "#eff2ff",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
  },
  largeInput: {
    minHeight: 80,
    textAlignVertical: "top",
    width: "90%",
    alignSelf: "center",
  },
  buttonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  moodPill: {
    flex: 1,
    minWidth: "30%",
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 6,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
  },
  moodPillSelected: {
    backgroundColor: "#7c3aed",
    borderColor: "#a78bfa",
  },
  moodPillText: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "700",
  },
  moodPillTextSelected: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  saveButton: {
    backgroundColor: "#4f46e5",
    paddingVertical: 18,
    borderRadius: 22,
    alignItems: "center",
    marginTop: 4,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  successText: {
    color: "#a7f3d0",
    fontSize: 15,
    marginTop: 18,
    textAlign: "center",
  },
});
