// app/(tabs)/history.tsx
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTabBarAutoHide } from "../../components/HideOnScrollTabBar";
import { getMoods } from "../../utils/moodApi";

interface Mood {
  id: number;
  mood: string;
  note?: string;
  created_at: string;
}

const normalizeDateKey = (dateTime: string) => {
  const normalized = dateTime.replace(" ", "T");
  const date = new Date(normalized);
  if (!Number.isNaN(date.getTime())) {
    return date.toISOString().slice(0, 10);
  }
  return dateTime.split(" ")[0] ?? dateTime;
};

const sortMoodsByDate = (items: Mood[]) => {
  return [...items].sort((a, b) => {
    const aDate = new Date(a.created_at.replace(" ", "T")).getTime();
    const bDate = new Date(b.created_at.replace(" ", "T")).getTime();
    return bDate - aDate;
  });
};

const calculateStreak = (items: Mood[]) => {
  const dayKeys = Array.from(
    new Set(items.map((item) => normalizeDateKey(item.created_at))),
  ).sort((a, b) => b.localeCompare(a));

  if (dayKeys.length === 0) {
    return 0;
  }

  let streak = 1;

  for (let i = 1; i < dayKeys.length; i++) {
    const previousDate = new Date(dayKeys[i - 1]);
    const currentDate = new Date(dayKeys[i]);
    const diffDays = Math.round(
      (previousDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffDays === 1) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

export default function HistoryScreen() {
  const [moods, setMoods] = useState<Mood[]>([]);
  const [streak, setStreak] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadMoods = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await getMoods();
      const sorted = sortMoodsByDate(data);
      setMoods(sorted);
      setStreak(calculateStreak(sorted));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load moods";
      console.error("History load error:", error);
      setErrorMessage(message);
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMoods();
    setRefreshing(false);
  }, [loadMoods]);

  useEffect(() => {
    loadMoods();
  }, [loadMoods]);

  useFocusEffect(
    useCallback(() => {
      loadMoods();
    }, [loadMoods]),
  );

  const { onScroll } = useTabBarAutoHide();

  return (
    <View style={styles.container}>
      {moods.length === 0 ? (
        <Text style={styles.empty}>No mood records yet</Text>
      ) : loading ? (
        <Text style={styles.empty}>Loading mood history...</Text>
      ) : errorMessage ? (
        <Text style={styles.empty}>{errorMessage}</Text>
      ) : moods.length === 0 ? (
        <Text style={styles.empty}>No mood records yet</Text>
      ) : (
        <>
          <View style={styles.streakBanner}>
            <Text style={styles.streakLabel}>Current streak</Text>
            <Text style={styles.streakCount}>
              {streak} day{streak === 1 ? "" : "s"}
            </Text>
            <Text style={styles.streakHint}>
              {streak > 0
                ? "Nice work — keep logging daily to grow your streak."
                : "Log a mood today to start your streak."}
            </Text>
          </View>
          <FlatList
            style={styles.list}
            data={moods}
            keyExtractor={(item) => item.id.toString()}
            onScroll={onScroll}
            scrollEventThrottle={16}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({ item }) => (
              <View style={styles.item}>
                <Text style={styles.mood}>{item.mood}</Text>
                {item.note ? (
                  <Text style={styles.note}>{item.note}</Text>
                ) : null}
                <Text style={styles.date}>{item.created_at}</Text>
              </View>
            )}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#08101f",
  },
  list: {
    flex: 1,
  },
  empty: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 18,
    color: "#94a3b8",
  },
  streakBanner: {
    backgroundColor: "rgba(79, 70, 229, 0.18)",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(79, 70, 229, 0.28)",
  },
  streakLabel: {
    color: "#c7d2fe",
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "600",
  },
  streakCount: {
    color: "#eff2ff",
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 6,
  },
  streakHint: {
    color: "#cbd5e1",
    fontSize: 14,
    lineHeight: 20,
  },
  item: {
    padding: 18,
    marginBottom: 14,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 22,
  },
  mood: { fontSize: 18, fontWeight: "700", color: "#eff2ff" },
  note: {
    fontSize: 14,
    color: "#cbd5e1",
    marginTop: 8,
    lineHeight: 22,
  },
  date: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 10,
    textAlign: "right",
  },
});
